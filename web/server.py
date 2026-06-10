#!/usr/bin/env python3
"""
Simple HTTP server for the YouTube Summarizer web interface.
This server serves the static web page and can be used for local development.
"""

import http.server
import socketserver
import os
import webbrowser
import argparse
from pathlib import Path

PORT = 3000
DIRECTORY = Path(__file__).parent

class CustomHandler(http.server.SimpleHTTPRequestHandler):
    """Custom HTTP handler with CORS support for local development."""
    
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(DIRECTORY), **kwargs)
    
    def end_headers(self):
        # Add CORS headers for local development
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate')
        super().end_headers()
    
    def do_OPTIONS(self):
        self.send_response(200)
        self.end_headers()
    
    def log_message(self, format, *args):
        """Custom log format with colors."""
        print(f"\033[90m[{self.log_date_time_string()}]\0033[0m {format % args}")

def main():
    parser = argparse.ArgumentParser(description='YouTube Summarizer Web Server')
    parser.add_argument('-p', '--port', type=int, default=PORT, help=f'Port to run the server (default: {PORT})')
    parser.add_argument('--no-browser', action='store_true', help='Do not open browser automatically')
    args = parser.parse_args()
    
    port = args.port
    
    # Find available port
    while True:
        try:
            with socketserver.TCPServer(("", port), CustomHandler) as httpd:
                break
        except OSError:
            port += 1
            if port > args.port + 100:
                print("Could not find available port")
                return
    
    print(f"""
╔═══════════════════════════════════════════════════════════╗
║           🎬 YouTube Summarizer Web Server               ║
╠═══════════════════════════════════════════════════════════╣
║                                                           ║
║  Server running at: http://localhost:{port}              ║
║  Web page: http://localhost:{port}/index.html            ║
║                                                           ║
║  Press Ctrl+C to stop the server                         ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
    """)
    
    # Open browser automatically
    if not args.no_browser:
        try:
            webbrowser.open(f'http://localhost:{port}/index.html')
            print(f"🌐 Opening browser...")
        except Exception:
            pass
    
    print(f"📡 Serving files from: {DIRECTORY.absolute()}")
    print(f"🔌 Ready for connections on port {port}\n")
    
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n\n👋 Server stopped by user")
        httpd.shutdown()

if __name__ == "__main__":
    main()
