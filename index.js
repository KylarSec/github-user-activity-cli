// Get username from terminal
const username = process.argv[2];

if (!username) {
  console.error("error: Please provide a Github Username");
  process.exit(1);
}

console.log(`Fetching activity for: ${username}\n`);

function formatEvent(event) {
  const { type, repo, payload } = event;
  const repoName = repo.name;

  switch (type) {
    case "CommitCommentEvent":
      return `Commented on a commit in ${repoName}`;

    case "CreateEvent": {
      const { ref, ref_type } = payload;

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

    case "GollumEvent": {
      return payload.pages
        .map(
          (page) => `${page.action} wiki page "${page.title}" in ${repoName}`,
        )
        .join("\n");
    }

    case "IssueCommentEvent":
      return `Commented on issue #${payload.issue.number} in ${repoName}`;

    case "IssuesEvent":
      return `${payload.action} issue #${payload.issue.number} in ${repoName}`;

    case "MemberEvent":
      return `Added ${payload.member.login} as a collaborator to ${repoName}`;

    case "PublicEvent":
      return `Made repository ${repoName} public`;

    case "PullRequestEvent": {
      const action = payload.pull_request.merged ? "merged" : payload.action;

      return `${action} pull request #${payload.number} in ${repoName}`;
    }

    case "PullRequestReviewEvent":
      return `${payload.review.state} review on pull request #${payload.pull_request.number} in ${repoName}`;

    case "PullRequestReviewCommentEvent":
      return `Commented on pull request #${payload.pull_request.number} in ${repoName}`;

    case "PushEvent": {
      const branch = payload.ref.replace("refs/heads/", "");
      return `Pushed changes to ${branch} in ${repoName}`;
    }

    case "ReleaseEvent":
      return `Published release ${payload.release.tag_name} in ${repoName}`;

    case "WatchEvent":
      return `Starred ${repoName}`;

    default:
      return undefined;
  }
}

try {
  const res = await fetch(`https://api.github.com/users/${username}/events`);

  if (!res.ok) {
    throw new Error(`GitHub API returned status ${res.status}`);
  }

  const events = await res.json();

  if (!Array.isArray(events)) throw new Error("Unexpected API response format");

  // Take only 5 events
  events.slice(0, 5).forEach((event) => {
    const str = formatEvent(event);
    if (str) {
      console.log(str);
    }
  });
} catch (error) {
  console.error(`error: `, error.message);
}
