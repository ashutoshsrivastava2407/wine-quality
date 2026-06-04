import http.server
import socketserver
import webbrowser
import threading
import time

PORT = 8000
DIRECTORY = "."

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

def open_browser():
    # Wait for the server to start
    time.sleep(1)
    url = f"http://localhost:{PORT}/index.html"
    print(f"Opening browser at {url} ...")
    webbrowser.open(url)

def main():
    # Run browser open in a separate thread
    threading.Thread(target=open_browser, daemon=True).start()
    
    # Start local HTTP server
    with socketserver.TCPServer(("", PORT), Handler) as httpd:
        print(f"Serving local website at http://localhost:{PORT} (Press Ctrl+C to stop)")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nStopping server.")

if __name__ == "__main__":
    main()
