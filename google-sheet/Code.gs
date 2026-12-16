/**
 * VoltWay control API. Lets the site read and change a DEMO COPY of the GRC workbook.
 *
 * Anyone who opens the site can change this copy, so never add this script to the
 * original workbook. Only the cells listed in FIELDS can be written.
 */
const YES_NO = ['Yes', 'No'];
const SHEETS = {
  control: { name: 'SoA', firstRow: 11, rows: 93, idColumn: 2, columns: 15 },
  risk: { name: 'Risk Register', firstRow: 6, rows: 52, idColumn: 1, columns: 24 },
};
const FIELDS = {
  control: {
    applicable: { column: 4, values: YES_NO },
    implemented: { column: 7, values: ['Yes', 'Partially', 'No'] },
    evidence: { column: 12, values: YES_NO },
  },
  risk: {
    impact: { column: 5, values: [1, 2, 3, 4, 5] },
    likelihood: { column: 6, values: [1, 2, 3, 4, 5] },
    planStatus: { column: 13, values: ['Not started', 'In progress', 'Completed'] },
    reviewDate: { column: 22, date: true },
  },
};

/** Run once from the editor, on the demo copy only. Run it again to save a new starting point. */
function setup() {
  // The reminder addresses are personal, and the demo does not need them.
  SpreadsheetApp.getActive().getSheetByName('Lists').getRange('L2:L11').clearContent();
  const store = PropertiesService.getScriptProperties();
  Object.keys(FIELDS).forEach((type) => {
    const start = readRows(type).map((item) => Object.keys(FIELDS[type]).map((field) => item[field]));
    store.setProperty('start-' + type, JSON.stringify(start));
  });
}

function doGet() {
  return reply(() => readState());
}

function doPost(event) {
  return reply(() => {
    const request = JSON.parse(event.postData.contents);
    const lock = LockService.getScriptLock();
    lock.waitLock(15000);
    try {
      let cell = '';
      if (request.action === 'reset') reset();
      else if (request.action === 'set') cell = setField(request);
      else throw new Error('Unknown action');
      SpreadsheetApp.flush(); // wait for the sheet's formulas
      return Object.assign(readState(), { cell: cell });
    } finally {
      lock.releaseLock();
    }
  });
}

function reply(work) {
  let body;
  try {
    body = Object.assign({ ok: true }, work());
  } catch (error) {
    body = { ok: false, error: String(error.message || error) };
  }
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function setField(request) {
  const own = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
  if (!own(FIELDS, request.type) || !own(FIELDS[request.type], request.field))
    throw new Error('This field cannot be changed');
  const field = FIELDS[request.type][request.field];
  const index = readRows(request.type).findIndex((item) => item.id === request.id);
  if (index < 0) throw new Error('Unknown id');
  const range = sheetOf(request.type).getRange(
    SHEETS[request.type].firstRow + index,
    field.column
  );
  range.setValue(checkValue(field, request.value));
  return SHEETS[request.type].name + '!' + range.getA1Notation();
}

function checkValue(field, value) {
  if (!field.date) {
    if (field.values.indexOf(value) < 0) throw new Error('This value is not allowed');
    return value;
  }
  const match = /^(20\d\d)-(\d\d)-(\d\d)$/.exec(value);
  const date = match && new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  if (!date || date.getDate() !== Number(match[3])) throw new Error('This date is not valid');
  return date;
}

function reset() {
  const store = PropertiesService.getScriptProperties();
  Object.keys(FIELDS).forEach((type) => {
    const saved = store.getProperty('start-' + type);
    if (!saved) throw new Error('Run setup first');
    const start = JSON.parse(saved);
    Object.keys(FIELDS[type]).forEach((name, i) => {
      const field = FIELDS[type][name];
      sheetOf(type)
        .getRange(SHEETS[type].firstRow, field.column, start.length, 1)
        .setValues(start.map((row) => [checkValue(field, row[i])]));
    });
  });
}

function sheetOf(type) {
  return SpreadsheetApp.getActive().getSheetByName(SHEETS[type].name);
}

function readRows(type) {
  const info = SHEETS[type];
  const zone = Session.getScriptTimeZone();
  return sheetOf(type)
    .getRange(info.firstRow, 1, info.rows, info.columns)
    .getValues()
    .map((row) => {
      const item = { id: String(row[info.idColumn - 1]).split(' ')[0] };
      Object.keys(FIELDS[type]).forEach((name) => {
        const value = row[FIELDS[type][name].column - 1];
        item[name] =
          value instanceof Date ? Utilities.formatDate(value, zone, 'yyyy-MM-dd') : value;
      });
      // These come from the sheet's own formulas.
      if (type === 'control') item.status = row[13];
      else {
        item.score = row[6];
        item.level = row[7];
        item.overdue = String(row[22]).indexOf('OVERDUE') === 0;
      }
      return item;
    });
}

function readState() {
  const figures = SpreadsheetApp.getActive()
    .getSheetByName('Compliance Dashboard')
    .getRange('C5:C11')
    .getValues()
    .map((row) => row[0]);
  return {
    controls: readRows('control'),
    risks: readRows('risk'),
    dashboard: {
      applicable: figures[0],
      compliant: figures[1],
      inProgress: figures[2],
      nonCompliant: figures[3],
      excluded: figures[4],
      share: figures[6],
    },
  };
}
