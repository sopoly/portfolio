# alisolejmani.ir — Terminal Portfolio

A personal portfolio with a Kali Linux-inspired terminal interface. The terminal is simulated in the browser: commands display portfolio sections and do not execute operating-system commands.

## Features

- Run commands by typing or clicking the command guide
- Tab completion and command history with the up and down arrow keys
- Tehran local time and Gregorian date
- Light and dark themes, with the selected theme saved in the browser
- No external dependencies, backend, or build step

## Run locally

From the project directory, start a local web server:

```bash
cd /path/to/portfolio
python3 -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000) in your browser. Press `Ctrl+C` in the terminal to stop the server.

## Terminal commands

| Command | Description |
| --- | --- |
| `help` or `?` | List available commands |
| `whoami` | Show the profile introduction |
| `projects` or `ls` | List projects; use `projects 1` for details |
| `stack` or `skills` | Show skills and tools |
| `experience` or `exp` | Show work experience |
| `contact` | Show email and social links |
| `clear` or `Ctrl+L` | Clear the terminal output |
| `exit` | Return to the previous browser page, when available |

## Customize

Profile, project, skill, experience, and contact details are stored in the `CONTENT` object in `index.html`. Replace the sample values and links with your own information.

## Deployment

This is a static HTML site and can be deployed to any static hosting provider. The current features do not require a backend. A contact form and dynamic server-powered content are not included.
