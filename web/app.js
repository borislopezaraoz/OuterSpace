// OuterSpace HUD JavaScript

console.log('OuterSpace HUD loaded');

// Send message to Swift
const sendMessage = (msg) => window.webkit?.messageHandlers?.selection?.postMessage(msg);

// Handle response from Swift
window.handleSwiftResponse = (response) => {
    console.log('Received response from Swift:', response);
    
    if (response === 'hello world') {
        // Display the response on the page
        document.body.innerHTML = `<div style="color: white; font-size: 24px; text-align: center; padding: 50px;">${response}</div>`;
        
        // Send message to show the window
        sendMessage('show-window');
    } else if (response === 'window-shown') {
        console.log('Window is now visible');
    }
};

// Send initial message when page loads
document.addEventListener('DOMContentLoaded', () => {
    console.log('Page loaded, sending list-windows message');
    sendMessage('list-windows');
});