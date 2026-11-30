export const PLATFORMS = { 'web-desktop': 'Web desktop', 'web-phone': 'Web phone', android: 'Android', ios: 'iOS' };

const SCREENSHOT = new RegExp(`^(${Object.keys(PLATFORMS).join('|')})-[a-z0-9-]+\\.png$`);
const ARCHIVE = /^[a-z]+-screenshots$/;

export const isScreenshot = (name) => SCREENSHOT.test(name);
export const isArchive = (name) => ARCHIVE.test(name);
export const platformOf = (name) => SCREENSHOT.exec(name)?.[1];
