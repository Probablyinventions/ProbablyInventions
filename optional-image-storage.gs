/*
  OPTIONAL: store every submitted Shadow Projector design in YOUR Google Drive (free).

  1. Go to script.google.com  ->  New project  ->  paste this whole file.
  2. Click Deploy -> New deployment -> type "Web app".
        Execute as: Me      Who has access: Anyone
  3. Authorise when asked, then copy the "Web app URL".
  4. Paste that URL after  upload_endpoint:  in content.txt  (section [workspace]).

  Each design is saved as a PNG in a Drive folder called "Shadow Projector Designs"
  and its link is placed into the customer's WhatsApp message.
  (Anyone with the link can view that image; the links are not guessable.)
  If you edit this script later, use Deploy -> Manage deployments -> New version.
*/
const FOLDER_NAME = 'Shadow Projector Designs';

function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  const m = String(d.image).match(/^data:(.+?);base64,(.+)$/);
  if (!m) return out({ error: 'bad image' });
  const who = String(d.name || 'design').replace(/[^\w\- ]/g, '').trim() || 'design';
  const stamp = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyy-MM-dd_HH-mm-ss');
  const blob = Utilities.newBlob(Utilities.base64Decode(m[2]), m[1], who + '_' + stamp + '.png');
  const it = DriveApp.getFoldersByName(FOLDER_NAME);
  const folder = it.hasNext() ? it.next() : DriveApp.createFolder(FOLDER_NAME);
  const file = folder.createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return out({ url: file.getUrl() });
}

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
