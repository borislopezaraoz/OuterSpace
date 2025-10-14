const windows = [
  {
    workspace: 'task4',
    'app-name': 'GitHub Desktop',
    'window-id': 41755,
    'window-title': 'GitHub Desktop',
  },
  {
    workspace: 'task4',
    'app-name': 'Google Chrome',
    'window-id': 39532,
    'window-title': 'Jasmine Spec Runner v5.10.0 - Google Chrome - Boris',
  },
  {
    workspace: 'task4',
    'app-name': 'Google Chrome',
    'window-id': 31891,
    'window-title': 'OuterSpace - Google Chrome - Boris',
  },
  {
    workspace: 'task3',
    'app-name': 'Google Chrome',
    'window-id': 31894,
    'window-title': 'lovable.dev - High memory usage - 899 MB - Google Chrome - Boris',
  },
  {
    workspace: 'work',
    'app-name': 'Microsoft Edge',
    'window-id': 31806,
    'window-title': 'Eurostar CloudSQL migration top use cases analysis - Google Docs - Microsoft Edge - Spotify',
  },
  {
    'app-name': 'Microsoft Edge',
    workspace: 'work',
    'window-id': 31803,
    'window-title':
      'Repository – BigQuery – Database Infrastruc… – Google Cloud console - Sleeping - Microsoft Edge - Spotify',
  },
  {
    workspace: 'task4',
    'app-name': 'Sublime Text',
    'window-id': 29738,
    'window-title': 'example.js — OuterSpace',
  },
  {
    workspace: 'work',
    'app-name': 'Sublime Text',
    'window-id': 23414,
    'window-title': 'plan.txt',
  },
  {
    workspace: 'task4',
    'app-name': 'iTerm2',
    'window-id': 38738,
    'window-title': 'aerospace list-windows --monitor focused --json --format  | pbcopy',
  },
];

const msg = {
  action: 'windows',
  windows: windows,
  focusedWindowId: '23414',
  state: {},
};

function test() {
  window.receiveMessageFromSwift(msg);
}
