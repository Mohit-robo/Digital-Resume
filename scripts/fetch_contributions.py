"""Write the GitHub contribution calendar to assets/data/contributions.json.

Runs in the daily "Contributions" GitHub Action. Uses CONTRIBUTIONS_TOKEN when that
repository secret exists (a token that can see private contribution counts), and the
workflow's GITHUB_TOKEN otherwise. Private contributions only appear when "Include
private contributions on my profile" is turned on in the GitHub profile settings.
"""

from __future__ import annotations

import json
import os
import sys
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

QUERY = """
query($login: String!) {
  user(login: $login) {
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount } }
      }
    }
  }
}
"""


def fetch_calendar(login: str, *, token: str) -> dict:
    """Fetch the contribution calendar for one user from the GraphQL API.

    Args:
        login: GitHub login to read.
        token: Token sent as a bearer token.

    Returns:
        The ``contributionCalendar`` object.

    Raises:
        RuntimeError: When the API answers with errors.
    """
    body = json.dumps({"query": QUERY, "variables": {"login": login}}).encode()
    request = urllib.request.Request(
        "https://api.github.com/graphql",
        data=body,
        headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json"},
    )
    with urllib.request.urlopen(request, timeout=30) as response:
        payload = json.load(response)

    if payload.get("errors"):
        raise RuntimeError(payload["errors"])

    calendar = payload["data"]["user"]["contributionsCollection"]["contributionCalendar"]
    return calendar


def main() -> int:
    """Fetch the calendar and write it next to the site's other assets.

    Returns:
        Process exit code.
    """
    login = os.environ.get("CONTRIBUTIONS_LOGIN", "Mohit-robo")
    token = os.environ.get("CONTRIBUTIONS_TOKEN") or os.environ["GITHUB_TOKEN"]
    out = Path(os.environ.get("CONTRIBUTIONS_OUT", "assets/data/contributions.json"))

    calendar = fetch_calendar(login, token=token)
    days = [day for week in calendar["weeks"] for day in week["contributionDays"]]

    data = {
        "user": login,
        "endDate": days[-1]["date"],
        "total": calendar["totalContributions"],
        "days": [day["contributionCount"] for day in days],
        "updatedAt": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
    }
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(data, separators=(",", ":")) + "\n")
    print(f"{login}: {data['total']} contributions, {len(days)} days to {data['endDate']}")

    return 0


if __name__ == "__main__":
    sys.exit(main())
