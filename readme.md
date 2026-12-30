# GitHub User Activity CLI

A simple command-line application that fetches and displays a GitHub user's recent activity using the GitHub Events API.

## Requirements

- Node.js
- ES Modules enabled (`"type": "module"` in `package.json`)

## Usage

Run the command from the project root:

```bash
node . <github-username>
```

Example:

```bash
node . kamranahmedse
```

The CLI fetches the user's recent GitHub activity and displays up to 5 events in the terminal.

## Features

- Fetch recent activity from the GitHub Events API.
- Display different types of GitHub events in readable messages.
- Support events such as pushes, pull requests, issues, releases, and more.
- Handle missing usernames and API errors.
- Uses Node.js native `fetch()` without external dependencies.

## API

This project uses the GitHub Events API:

```text
https://api.github.com/users/<username>/events
```

## Technologies

- Node.js
- JavaScript
- GitHub REST API
