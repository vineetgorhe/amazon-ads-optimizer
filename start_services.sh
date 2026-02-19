#!/bin/bash
python3 -m uvicorn python_service.app:app --host 0.0.0.0 --port 5001 &
PYTHON_PID=$!

sleep 2

npm run dev &
NODE_PID=$!

trap "kill $PYTHON_PID $NODE_PID 2>/dev/null; exit" EXIT INT TERM

wait
