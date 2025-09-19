import Node from './Node.js';
import Tree from './Tree.js';
import { buildTree } from './buildTree.js';

// Sample data: multiple workspaces with multiple windows
export const sampleWindows = [
  { "app-name": "Chrome", "window-id": 101, "window-title": "ChatGPT", "workspace": "task1", "workspace-is-focused": false },
  { "app-name": "Chrome", "window-id": 102, "window-title": "Docs", "workspace": "task1", "workspace-is-focused": false },
  { "app-name": "VS Code", "window-id": 201, "window-title": "Project A", "workspace": "task2", "workspace-is-focused": true },
  { "app-name": "Terminal", "window-id": 202, "window-title": "Server Logs", "workspace": "task2", "workspace-is-focused": false },
  { "app-name": "Chrome", "window-id": 301, "window-title": "YouTube", "workspace": "task3", "workspace-is-focused": false },
  { "app-name": "Chrome", "window-id": 302, "window-title": "Email", "workspace": "task3", "workspace-is-focused": false },
  { "app-name": "Spotify", "window-id": 303, "window-title": "Playlist", "workspace": "task3", "workspace-is-focused": false },
  { "app-name": "VS Code", "window-id": 401, "window-title": "Project B", "workspace": "task4", "workspace-is-focused": false },
  { "app-name": "Terminal", "window-id": 402, "window-title": "Debug", "workspace": "task4", "workspace-is-focused": false },
  { "app-name": "Chrome", "window-id": 501, "window-title": "GitHub", "workspace": "task5", "workspace-is-focused": false },
];

// Build a tree using focusedWindowID = 202
export const workspaceTree = buildTree(sampleWindows, 202);
