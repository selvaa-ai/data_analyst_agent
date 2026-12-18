# Data Analyst Agent – PLAN

## Goal
Upload CSV/Excel → find schema + issues → fix with permission → answer questions with charts + insights.

## Users
Business owners, data analysts.

## Flow
upload → profile → detect issues → ask permission (interrupt) → clean → generate code → run → (error? fix, max 3) → chart + explain

## Stack
Gemini/Claude, LangGraph, FastAPI, PostgreSQL, React + Plotly, Docker

## Milestones
- D1: Plan, folders
- D2: Plain Python pipeline
- D3-4: LangGraph
- D5: FastAPI + Postgres
- D6-7: React UI
- D8: Eval + sandbox
- D9-10: Docker, deploy, README, demo

## Out of Scope (v1)
DB connection, forecasting, voice, auth

## Success Criteria
- Eval accuracy > 80% (20-30 questions)
- Self-fix retry max 3
- Unsafe code blocked
- Clean only after user approval
- Charts render in React