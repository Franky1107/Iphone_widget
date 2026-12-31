// Copies the pins of a public Pinterest board into a Google Drive folder and lists them for the Quote Board widget.
// First time: choose "setup" at the top and click Run. To copy new pins at once later: choose "copyNewPins" and click Run.

const FEED = 'https://in.pinterest.com/souravmallick90/landscape.rss';
const FOLDER_NAME = 'Quote Board Pins';
const HOURS = 12; // Google allows 1, 2, 4, 6, 8 or 12

function setup() {
  const folder = getFolder_();
  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t)); // running setup again leaves only one timer
  ScriptApp.newTrigger('copyNewPins').timeBased().everyHours(HOURS).create();
  copyNewPins();
  console.log('Folder: ' + folder.getUrl());
}

function copyNewPins() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) return; // another copy is running
  try {
    const store = PropertiesService.getScriptProperties(), done = store.getProperties(), folder = getFolder_();
    const reply = UrlFetchApp.fetch(FEED, { muteHttpExceptions: true });
    if (reply.getResponseCode() !== 200) throw new Error('Pinterest did not open the board: ' + reply.getResponseCode());
    const pins = readFeed_(reply.getContentText());
    let copied = 0;
    const failed = [];
    pins.forEach(({ path, at }) => {
      const id = path.slice(-36, -4);
      if (done['pin:' + id]) return; // copied before, so a picture you delete does not come back
      const picture = UrlFetchApp.fetch('https://i.pinimg.com/736x/' + path, { muteHttpExceptions: true });
      if (picture.getResponseCode() !== 200) { failed.push(id); return; } // tried again next time
      folder.createFile(picture.getBlob().setName(id + '.jpg'));
      store.setProperty('pin:' + id, String(at));
      done['pin:' + id] = String(at);
      copied++;
    });
    console.log(copied + ' new pictures copied' + (failed.length ? ', ' + failed.length + ' failed: ' + failed.join(', ') : ''));
  } finally {
    lock.releaseLock();
  }
}

// The widget opens this. With ?check=1 it looks for new pins first, at most once a minute
function doGet(e) {
  const cache = CacheService.getScriptCache();
  if (e && e.parameter && e.parameter.check && !cache.get('checked')) {
    cache.put('checked', '1', 60);
    try { copyNewPins(); } catch (error) { console.error(error); } // the pictures that are there still show
  }
  const done = PropertiesService.getScriptProperties().getProperties(), files = getFolder_().getFiles(), list = [];
  while (files.hasNext()) {
    const file = files.next();
    if (!file.getMimeType().startsWith('image/')) continue;
    const pin = file.getName().replace(/\.\w+$/, '');
    list.push({ file: file.getId(), pin, at: Number(done['pin:' + pin]) || file.getDateCreated().getTime() });
  }
  list.sort((a, b) => b.at - a.at);
  return ContentService.createTextOutput(JSON.stringify({ pins: list })).setMimeType(ContentService.MimeType.JSON);
}

function readFeed_(xml) {
  return xml.split('<item>').slice(1).map(item => ({
    path: (item.match(/i\.pinimg\.com\/\d+x\/([0-9a-f/]+\/[0-9a-f]{32}\.jpg)/) || [])[1],
    at: Date.parse((item.match(/<pubDate>([^<]+)/) || [])[1]) || Date.now(),
  })).filter(pin => pin.path); // the feed also holds a blank entry
}

function getFolder_() {
  const store = PropertiesService.getScriptProperties(), id = store.getProperty('folder');
  if (id) return DriveApp.getFolderById(id);
  const folder = DriveApp.createFolder(FOLDER_NAME);
  folder.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); // the widget cannot open private pictures
  store.setProperty('folder', folder.getId());
  return folder;
}
