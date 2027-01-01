# CrewCall demo script (about 2–3 minutes)

**0:00–0:25 | The problem**  
“When a question comes in, using every AI agent every time adds work and cost. CrewCall is our experiment in choosing a smaller team when the task allows it, while keeping the evidence visible.”

**0:25–0:50 | Meet the crew**  
Open Ask a Question. “The Researcher finds relevant passages in the notes. The Solver uses those passages to answer. The Critic checks the answer against the evidence and flags missing or conflicting information.”

**0:50–1:20 | Adaptive selection and evidence**  
Choose “Are we still in Room 12?” and run it. “This question needs the notes and a check, so the adaptive route brings in the Researcher, Solver and Critic. Here is the source passage, and the Critic catches that the room changed to Lab 3.”

**1:20–1:55 | Compare approaches**  
Choose Compare Answers with the same sample question. “We run Solver only, all three roles, and adaptive on the same input. We show the agents used and measured round-trip time. The sample questions have a separate expected answer check. These results are examples, not proof that one approach is always better. This browser benchmark uses deterministic retrieval and calculation; it does not call Gemini or report model token usage.”

**1:55–2:20 | Missing and conflicting evidence**  
Run “Who are the judges?” to show that an unsupported answer stays empty. Then ask “Where is the pitch?” with two notes naming different rooms. “CrewCall surfaces the conflict instead of choosing one passage as certain.”

**2:20–2:45 | Differentiation and applications**  
“Our focus is adaptive role routing, evidence passages attached to answers, and backend-scoped inputs between roles. The current retriever uses lightweight sparse word vectors and a small synonym map, not learned embeddings. This pattern could help teams search event notes, project handoffs or internal FAQs, where people need to see which note supports an answer.”

**Close**  
“CrewCall makes the agent choice visible and gives people evidence they can inspect. We’re Team TeraByte: Aanya Bansal, Srijan Jain and Tushar Goyal. Thanks.”
