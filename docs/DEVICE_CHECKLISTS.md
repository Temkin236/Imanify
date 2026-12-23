# Checklists for real devices

Nobody has done these yet. Automated tests ran in Chromium, Firefox and WebKit on Linux, which are not phones and not Safari itself.
Copy the table at the end for each device.

## Every device

- [ ] Register, confirm the email, sign in, sign out.
- [ ] Every screen opens. Nothing is cut off, also with the largest text size of the device.
- [ ] Amharic and Arabic: letters are whole, and Arabic runs from right to left.
- [ ] Quran: open Al-Baqarah and scroll far, play an ayah, repeat it, bookmark it, go to ayah 255.
- [ ] Ask the assistant something, watch it write, and stop it.
- [ ] Prayer times agree with a trusted local timetable.
- [ ] Turn the device to its side. On a tablet, check both ways.
- [ ] Open three surahs, switch off the network, close and open the app: Home, those surahs, azkar and calendar still work.
- [ ] After the next deployment the app offers the new version, and **Reload** brings it.

## Android, Chrome

- [ ] **Install app** in the header installs it. It opens without the browser bar, and the icon is not cut.
- [ ] A long press on the icon shows four shortcuts, and each opens its screen.
- [ ] Qibla: allow the sensor and compare with a real compass, away from metal.
- [ ] Turn on reminders and leave the app open at a prayer time: a notification appears.
- [ ] Voice input works, in the languages the phone supports.
- [ ] The back button closes dialogs and then goes back one screen.

## iPhone and iPad, Safari

- [ ] Share > **Add to Home Screen**. The app opens on its own, and the notch and the home bar cover nothing.
- [ ] Sign in again inside the installed app: it does not share its storage with Safari.
- [ ] Links in the confirmation and reset emails open in Safari and finish there.
- [ ] Qibla: tap to allow motion, then compare with the Compass app.
- [ ] The keyboard does not hide the question box of the assistant.
- [ ] Recitation starts after a tap and goes on to the next ayah.
- [ ] After a week without use: is the data of the device still there? Safari may delete it for sites that were not added to the Home Screen.

## Computer: Chrome, Firefox, Safari

- [ ] Chrome: the install button in the address bar. Safari on a Mac: File > **Add to Dock**. Firefox cannot install it on every system.
- [ ] Use only the keyboard: Tab reaches everything, the focus is always visible, Escape closes dialogs.
- [ ] Zoom to 200 %: nothing is lost.
- [ ] Safari: download the data, play a recitation, choose a date.

## Screen reader

TalkBack on Android, VoiceOver on iPhone, NVDA on Windows. Best done by someone who uses one every day.

- [ ] The name of the screen is read after moving to it.
- [ ] Register and sign in, with a wrong password first: the error is read out.
- [ ] Count one dhikr: the new number is read.
- [ ] Mark a prayer: the change is read.
- [ ] Open and close a dialog: the focus goes in and comes back.
- [ ] Ask the assistant: it says that it is writing, and the answer can be read.
- [ ] Arabic, Amharic and English are read with a voice of that language, if the device has one.

## Result

| Date | Person | Device and system | Browser | Commit | Passed | Problems |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| | | | | | | |
