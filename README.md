![Team TeraByte. One question. Who’s in?](./crewcall.png)

<h1 align="center">CrewCall</h1>

<p align="center"><strong>Would you call the whole team for a question one person could answer?</strong></p>

We built CrewCall to see when extra agents earn their place. It’s an adaptive multi-agent system that lets you compare three setups on the same question and notes. Run the Solver alone, use all three agents, or let CrewCall choose.

## Ten minutes to pitch

You’re outside Room 12. It’s empty. You ask, **“Are we still in Room 12?”**

> **Team notes · Line 1**<br>
> Our pitch moved from Room 12 to Lab 3.

Every setup found the same line. So what did the extra agents add?

- The **Researcher** narrowed five lines of notes down to one.
- The **Solver** quoted that line. Working alone, it searched all five itself.
- The **Critic** flagged **Room changed** because you asked about the old room.

For **180 ÷ 3**, only the Solver steps in. Each speaker gets **60 seconds**.

## Features

- **Adaptive routing** picks one, two or three agents for each question.
- **Source tracking** shows the exact passages and line numbers behind an answer.
- **Selective sharing** lets the Solver work from the Researcher’s chosen passages.
- **Verification** flags missing evidence and conflicts such as two different venues.
- **Side-by-side testing** compares answers, agent activity and elapsed time on the same input.

## Did more agents help?

We ran five sample questions through each setup. All three matched our answer key, including the expected source lines.

| Setup | Agent calls | Critic reviews |
| --- | ---: | ---: |
| Solver alone | 5 | 0 |
| All three every time | 15 | 5 |
| CrewCall | 12 | 3 |

CrewCall kept the room change warning with **20% fewer agent calls** than the full team. The Solver alone used the fewest calls, but gave no separate warning.

*These examples used search and arithmetic without a language model. The percentage measures agent calls only.*

## Tech Stack

| Part | What we used |
| --- | --- |
| Interface | HTML, CSS and JavaScript, with SVG for the three characters |
| Server | JavaScript on Cloudflare Workers to run the agents and stream their progress |
| Development and testing | Node.js to run CrewCall locally and check the answers and source lines |

<details>
<summary><strong>How we choose agents and find evidence</strong></summary>

![Calculations go to the Solver. Roles and summaries use the Researcher and Solver. Other questions use all three agents.](./routes.svg)

We use simple rules to choose a team. A calculation goes straight to the Solver. A question about a venue gets a separate source check.

For server lookups, the Researcher uses cosine similarity to rank passages by shared words and related terms. In the room example, the Solver received just 38 of the 162 characters in our notes.

When you add notes on the Ask a Question page, the browser searches them locally using weighted keywords.

</details>

---

**Team TeraByte** · Aanya Bansal, Srijan Jain and Tushar Goyal
