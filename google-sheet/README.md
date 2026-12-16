# Connect the Controller page to a Google Sheet

Use a **demo copy** of the workbook. Anyone who opens the site can change it.

1. Upload the Excel workbook to Google Drive, open it, and choose **File > Save as Google Sheets**. Rename the new file to `VoltWay demo`.
2. In the new sheet, open **Extensions > Apps Script**. Delete the sample code, paste `Code.gs`, and save.
3. In **Project Settings**, set the time zone to the same one as the sheet (Cairo).
4. Back in the editor, choose the `setup` function and select **Run**, then allow access. It clears the reminder email addresses from the copy and saves the starting values for the reset button.
5. Select **Deploy > New deployment > Web app**. Set **Execute as** to *Me* and **Who has access** to *Anyone*, then deploy.
6. Copy the address that ends with `/exec` into `SHEET_API` in `js/config.js`, and push.
7. Optional: share the sheet as *Anyone with the link, Viewer* and put that link in `SHEET_LINK`.

To check the connection, open the `/exec` address in a browser. It should show text that starts with `{"ok":true`.

After changing `Code.gs`, use **Deploy > Manage deployments > Edit > New version**, so the address stays the same.

## What the site can change

| Sheet | Columns |
| --- | --- |
| SoA | D Applicable, G Implemented, L Evidence available |
| Risk Register | E Impact, F Likelihood, M Treatment status, V Review date |

Scores, levels, compliance status and the dashboard percentage are read back from the sheet's formulas.
