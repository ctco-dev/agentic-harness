# Agentic Harness Engineering

Welcome to our self-hosted 2-day **Agentic Harness Engineering** workshop. Through systematic environment design, state management, verification, and control systems, this training teaches you how to make AI coding agents like Claude Code and Codex reliably build features, fix bugs, and automate engineering work.

Core industry references synthesized in this curriculum:
- [Martin Fowler: Harness Engineering](https://martinfowler.com/articles/harness-engineering.html)
- [OpenAI: Harness engineering: leveraging Codex in an agent-first world](https://openai.com/index/harness-engineering/)
- [Anthropic: Effective harnesses for long-running agents](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)
- [Anthropic: Harness design for long-running application development](https://www.anthropic.com/engineering/harness-design-long-running-apps)

## Get started

Choose your entry point—theory lectures and hands-on labs live together in this site.

<div class="card-grid">
  <a href="./lecture-01-why-capable-agents-still-fail/" class="card">
    <h3>Day 1: Foundations (Lectures 01–06)</h3>
    <p>Why capable models still fail, what a harness is, repository as system of record, instruction design, and cross-session continuity.</p>
  </a>
  <a href="./lecture-07-why-agents-overreach-and-under-finish/" class="card">
    <h3>Day 2: Control & Verification (Lectures 07–12)</h3>
    <p>Task boundaries (WIP=1), feature lists, preventing premature completion, E2E verification, observability, and clean handoffs.</p>
  </a>
  <a href="./labs/" class="card">
    <h3>Hands-on Labs (00–99)</h3>
    <p>Prepared, isolated workspaces with explicit Do / Record / Expect experiments and a capstone red-team hardening challenge.</p>
  </a>
  <a href="./labs/00-setup/" class="card">
    <h3>Machine Setup (Lab 00)</h3>
    <p>Check your Node.js, Git, and Claude Code environment and run your first isolated lab workspace.</p>
  </a>
</div>

## 2-Day Curriculum Overview

### Day 1 — Foundations & Context Architecture

1. **Theory Part 1:**
   - [Lecture 01. Why Capable Agents Still Fail](./lecture-01-why-capable-agents-still-fail/)
   - [Lecture 02. What a Harness Actually Is](./lecture-02-what-a-harness-actually-is/)
   - [Lecture 03. Why the Repository Must Become the System of Record](./lecture-03-why-the-repository-must-become-the-system-of-record/)
2. **Core Reading:**
   - [Martin Fowler: Harness Engineering](https://martinfowler.com/articles/harness-engineering.html)
3. **Theory Part 2:**
   - [Lecture 04. Why One Giant Instruction File Fails](./lecture-04-why-one-giant-instruction-file-fails/)
   - [Lecture 05. Why Long-Running Tasks Lose Continuity](./lecture-05-why-long-running-tasks-lose-continuity/)
   - [Lecture 06. Why Initialization Needs Its Own Phase](./lecture-06-why-initialization-needs-its-own-phase/)
4. **Day 1 Hands-on Labs:** [00-setup](./labs/00-setup/) → [02-permissions](./labs/02-permissions/) → [01-prompt-only-vs-harness](./labs/01-prompt-only-vs-harness/)

### Day 2 — Scope Control, Verification & Hardening

1. **Theory Part 3:**
   - [Lecture 07. Why Agents Overreach and Under-Finish](./lecture-07-why-agents-overreach-and-under-finish/)
   - [Lecture 08. Why Feature Lists Are Harness Primitives](./lecture-08-why-feature-lists-are-harness-primitives/)
   - [Lecture 09. Why Agents Declare Victory Too Early](./lecture-09-why-agents-declare-victory-too-early/)
2. **Theory Part 4:**
   - [Lecture 10. Why End-to-End Testing Changes Results](./lecture-10-why-end-to-end-testing-changes-results/)
   - [Lecture 11. Why Observability Belongs Inside the Harness](./lecture-11-why-observability-belongs-inside-the-harness/)
   - [Lecture 12. Why Every Session Must Leave a Clean State](./lecture-12-why-every-session-must-leave-a-clean-state/)
3. **Day 2 Hands-on Labs:** [03-hooks](./labs/03-hooks/) → [04-skills](./labs/04-skills/) → [05-subagents](./labs/05-subagents/) → [06-resume-from-state](./labs/06-resume-from-state/) → [07-mcp-overhead](./labs/07-mcp-overhead/) → [99-sandbox (Capstone)](./labs/99-sandbox/)

## The Core Mechanism of a Harness

A harness does not "make the model smarter"—it establishes a closed-loop **working system** around the model:

```mermaid
graph TD
    A["Clear Objective<br/>AGENTS.md"] --> B("Initialization<br/>init.sh")
    B --> C{"Run Tasks<br/>AI Agent"}
    C -->|Encounter Issues| D["Runtime Feedback<br/>CLI / Logs"]
    D -->|Auto-fix| C
    C -->|Code Completed| E{"Verify & QA<br/>Test suite"}
    E -->|Failed| D
    E -->|Passed| F["Cleanup & Handoff<br/>progress.md"]

    classDef primary fill:#D95C41,stroke:#C14E36,color:#fff,font-weight:bold;
    classDef process fill:#F4F3EE,stroke:#D1D1D1,color:#1A1A1A;
    classDef check fill:#EAE8E1,stroke:#B3B3B3,color:#1A1A1A;

    class A,F primary;
    class B,D process;
    class C,E check;
```

## What You Will Master

<ul class="index-list">
  <li><strong>Constrain agent behavior</strong> with deterministic permissions, hooks, and explicit boundaries.</li>
  <li><strong>Maintain context</strong> across long-running, multi-session tasks with structured state files.</li>
  <li><strong>Stop agents</strong> from overreaching or declaring victory before real verification passes.</li>
  <li><strong>Verify work</strong> using independent, end-to-end checks and feedback loops.</li>
  <li><strong>Harden real harnesses</strong> against prompt injection, scope creep, and unsafe actions.</li>
</ul>
