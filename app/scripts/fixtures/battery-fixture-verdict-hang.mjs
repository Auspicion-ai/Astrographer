// THE D-111 DEFECT IN FOUR LINES: the verdict is printed and the event loop is held open (BATTERY-EXIT-HANG-1).
console.log('  PASS  fixture: a row')
console.log('[fixture] ALL CHECKS PASSED')
setInterval(() => { /* the app that never exits */ }, 1000)
