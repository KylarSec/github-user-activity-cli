// Get username from terminal
const username = process.argv[2];

// Stop execution if username is not provided
if (!username) {
  console.error("error: Please provide a Github Username");
  process.exit(1);
}

console.log(`Fetching activity for: ${username}\n`);

// Convert GitHub events into readable activity messages
function formatEvent(event) {
  const { type, repo, payload } = event;
  const repoName = repo.name;

  switch (type) {
    case "CommitCommentEvent":
      return `Commented on a commit in ${repoName}`;

    case "CreateEvent": {
      const { ref, ref_type } = payload;

      // Repository creation has no ref, so handle it separately
      if (ref_type === "repository") {
        return `Created repository ${repoName}`;
      }

      return `Created ${ref_type} ${ref} in ${repoName}`;
    }

    case "DeleteEvent":
      return `Deleted ${payload.ref_type} ${payload.ref} in ${repoName}`;

    case "DiscussionEvent":
      return `Created discussion "${payload.discussion.title}" in ${repoName}`;

    case "ForkEvent":
      return `Forked ${repoName}`;

    case "GollumEvent":
      // One event can contain multiple wiki page changes
      return payload.pages
        .map(
          (page) => `${page.action} wiki page "${page.title}" in ${repoName}`,
        )
        .join("\n");

    case "IssueCommentEvent":
      return `Commented on issue #${payload.issue.number} in ${repoName}`;

    case "IssuesEvent":
      return `${payload.action} issue #${payload.issue.number} in ${repoName}`;

    case "MemberEvent":
      return `Added ${payload.member.login} as a collaborator to ${repoName}`;

    case "PublicEvent":
      return `Made repository ${repoName} public`;

    case "PullRequestEvent": {
      // Show "merged" when the pull request has been merged
      const action = payload.pull_request.merged ? "merged" : payload.action;

      return `${action} pull request #${payload.number} in ${repoName}`;
    }

    case "PullRequestReviewEvent":
      return `${payload.review.state} review on pull request #${payload.pull_request.number} in ${repoName}`;

    case "PullRequestReviewCommentEvent":
      return `Commented on pull request #${payload.pull_request.number} in ${repoName}`;

    case "PushEvent": {
      // Extract the branch name from the full Git reference
      const branch = payload.ref.replace("refs/heads/", "");
      return `Pushed changes to ${branch} in ${repoName}`;
    }

    case "ReleaseEvent":
      return `Published release ${payload.release.tag_name} in ${repoName}`;

    case "WatchEvent":
      return `Starred ${repoName}`;

    // Ignore event types that are not handled
    default:
      return undefined;
  }
}

try {
  // Fetch recent activity from the GitHub API
  const res = await fetch(`https://api.github.com/users/${username}/events`);

  // Fetch does not throw for HTTP errors, so check the response status
  if (!res.ok) {
    throw new Error(`GitHub API returned status ${res.status}`);
  }

  const events = await res.json();

  // Make sure the API returned an array of events
  if (!Array.isArray(events)) {
    throw new Error("Unexpected API response format");
  }

  // Display the latest 5 events
  events.slice(0, 5).forEach((event) => {
    const str = formatEvent(event);

    // Skip events that do not have a formatter
    if (str) {
      console.log(str);
    }
  });
} catch (error) {
  // Handle API, network, and processing errors
  console.error("error:", error.message);
}
