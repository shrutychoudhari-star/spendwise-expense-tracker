@echo off
title SpendWise - Personal Expense Tracker
echo =======================================================
echo          SpendWise - Personal Expense Tracker
echo =======================================================
echo.
echo Starting Python HTTP REST API Server and SQLite Database...
echo Opening application in your default browser...
echo.

start http://127.0.0.1:5000

python server.py

pause
