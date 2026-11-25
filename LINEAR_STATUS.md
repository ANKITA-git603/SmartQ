# Linear Issue Tracking Status Update

**Project**: SmartQ — Real-Time Digital Queue Management System  
**Issue Key**: API-01  
**Title**: Fix All 404 API Errors & Connect Frontend to Real Express Backend  
**Status**: COMPLETED ✅  

---

## 1. Implementation Summary
The root cause of `404 Not Found` API errors was diagnosed and resolved end-to-end:

1. **Root Cause Resolved**: In `backend/seed/seedData.js`, an unhandled `ReferenceError: customerUser1 is not defined` crashed the Express backend server on startup. Consequently, HTTP calls to `/api/...` were intercepted by Vite dev server (port 3000) fallback, which served HTML text (`<!DOCTYPE html>...`) returning 404 status.
2. **Backend Server Restored**: Resolved seed error and verified Express backend running on `http://localhost:5000` with WebSockets active.
3. **Centralized `apiClient.js`**: Created [apiClient.js](file:///c:/Users/Ankita%20Gupta/OneDrive/Desktop/SmartQ/frontend/src/services/apiClient.js) providing single-point HTTP request handling, JWT token authorization header insertion, and content-type response validation.
4. **Services Refactored**: Refactored [branchService.js](file:///c:/Users/Ankita%20Gupta/OneDrive/Desktop/SmartQ/frontend/src/services/branchService.js) and [tokenService.js](file:///c:/Users/Ankita%20Gupta/OneDrive/Desktop/SmartQ/frontend/src/services/tokenService.js) to utilize `apiClient.js`.
5. **Concurrent Server Launcher**: Added [start-dev.js](file:///c:/Users/Ankita%20Gupta/OneDrive/Desktop/SmartQ/start-dev.js) and updated root `package.json` to launch both Express backend (port 5000) and Vite frontend (port 3000) concurrently with `npm run dev`.

---

## 2. API Verification Matrix

| Endpoint | Method | Status | Verified Response Data |
|---|---|---|---|
| `/api/branches` | `GET` | **200 OK** | `{ success: true, branches: [...] }` |
| `/api/branches/services` | `GET` | **200 OK** | `{ success: true, services: [...] }` |
| `/api/tokens/user?userId=user-customer-demo` | `GET` | **200 OK** | `{ success: true, tokens: [ A-018, historical... ] }` |
| `/api/tokens/user?userId=user-staff-demo` | `GET` | **200 OK** | `{ success: true, tokens: [...] }` |
| `/api/tokens/user?userId=user-admin-demo` | `GET` | **200 OK** | `{ success: true, tokens: [...] }` |
| `/api/tokens` | `POST` | **201 Created** | Dynamic token booking & queue position calculation |
| `/api/tokens/:id/checkin` | `POST` | **200 OK** | Validates status & transitions `BOOKED` → `CHECKED_IN` |
| `/api/tokens/:id/cancel` | `POST` | **200 OK** | Sets `CANCELLED` and updates active queue metrics |

---

## 3. Files Modified & Created

### Created Files
- [apiClient.js](file:///c:/Users/Ankita%20Gupta/OneDrive/Desktop/SmartQ/frontend/src/services/apiClient.js) — Centralized API HTTP client
- [start-dev.js](file:///c:/Users/Ankita%20Gupta/OneDrive/Desktop/SmartQ/start-dev.js) — Concurrent backend & frontend launcher script

### Modified Files
- [seedData.js](file:///c:/Users/Ankita%20Gupta/OneDrive/Desktop/SmartQ/backend/seed/seedData.js) — Fixed `customerUser1` definition reference error
- [server.js](file:///c:/Users/Ankita%20Gupta/OneDrive/Desktop/SmartQ/backend/server.js) — Cleaned Express server listen port handling
- [tokenController.js](file:///c:/Users/Ankita%20Gupta/OneDrive/Desktop/SmartQ/backend/controllers/tokenController.js) — User token mapping for demo and authenticated users
- [branchService.js](file:///c:/Users/Ankita%20Gupta/OneDrive/Desktop/SmartQ/frontend/src/services/branchService.js) — Refactored to use `apiClient.js`
- [tokenService.js](file:///c:/Users/Ankita%20Gupta/OneDrive/Desktop/SmartQ/frontend/src/services/tokenService.js) — Refactored to use `apiClient.js`
- [package.json](file:///c:/Users/Ankita%20Gupta/OneDrive/Desktop/SmartQ/package.json) — Added root `start-dev.js` script execution
