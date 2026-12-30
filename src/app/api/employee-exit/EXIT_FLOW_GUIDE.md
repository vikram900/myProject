# Employee Exit – Step-by-Step Flow (All 3 Types)

API base: `PATCH /employee-exits/:exitId/transition`  
Body: `nextStatus` + optional `approvalUpdates`, `notice`, `clearanceUpdates`, `fnf`, `remarks`.

---

## 1. RESIGNATION (Employee khud resign karta hai)

### Create (POST /employee-exits)
- **Required:** `employeeId`, `exitType: "resignation"`, `reason`, `resignationDate`
- **Optional:** `noticeStartDate`, `lastWorkingDate`, `noticeRequired`, `noticeBuyout`, `buyoutAmount`, `immediateExit`
- **initiatedBy:** Backend use karta hai resign karne wale employee ki ID = `employeeId` (frontend se alag bhejne ki zaroorat nahi)

### Step 1: initiated → approval_pending
- **nextStatus:** `"approval_pending"`
- **Body:** Sirf status change (koi approval update nahi)
```json
{ "nextStatus": "approval_pending" }
```

### Step 2: approval_pending → approved
- **Condition:** Manager + HR dono approve honi chahiye (dono ki approval row status = approved)
- **nextStatus:** `"approved"`
- **approvalUpdates:** Pehle Manager approve kare, phir HR (ya ek hi call me dono bhej sakte ho)
  - Manager approve: Manager role wale employee ki `employeeId` + `status: "approved"`
  - HR approve: HR role wale employee ki `employeeId` + `status: "approved"`
```json
{
  "nextStatus": "approved",
  "approvalUpdates": [
    { "employeeId": "<manager_employeeId>", "status": "approved", "comments": "Approved by manager" },
    { "employeeId": "<hr_employeeId>", "status": "approved", "comments": "Approved by HR" }
  ]
}
```
- **Reject:** Agar HR reject karna ho to `nextStatus: "rejected"` (approvalUpdates me HR rejected bhejna hoga ya flow hisaab se).

### Step 3: approved → notice_running
- **Condition:** `noticeRequired` true ho, `noticeStartDate` aur `lastWorkingDate` set hon
- **nextStatus:** `"notice_running"`
- **notice:** Agar create pe dates nahi di thi to yahan bhej sakte ho
```json
{
  "nextStatus": "notice_running",
  "notice": {
    "noticeStartDate": "2026-02-15",
    "lastWorkingDate": "2026-03-15",
    "noticeRequired": true
  }
}
```

### Step 4: notice_running → clearance_in_progress
- **nextStatus:** `"clearance_in_progress"`
```json
{ "nextStatus": "clearance_in_progress" }
```
- Backend automatically exit interview seed karta hai (absconding nahi hai to).

### Step 5: Clearances complete karo (same status, multiple calls ya ek call)
- **Mandatory departments (resignation):** IT, Admin, Finance, Manager (org ke in naam ke departments ki `departmentId` use karo)
- Har department ke liye clearance update bhejo; sab cleared ho jaye tab next step
```json
{
  "nextStatus": "clearance_in_progress",
  "clearanceUpdates": [
    { "departmentId": "<IT_dept_id>", "cleared": true, "remarks": "Laptop returned" },
    { "departmentId": "<Admin_dept_id>", "cleared": true, "remarks": "Done" },
    { "departmentId": "<Finance_dept_id>", "cleared": true, "remarks": "No dues" },
    { "departmentId": "<Manager_dept_id>", "cleared": true, "remarks": "Handover done" }
  ]
}
```
- Clearances alag-alag API calls me bhi kar sakte ho; jab saari mandatory clearances cleared ho jaye tab next step.

### Step 6: clearance_in_progress → fnf_in_progress
- **Condition:** Saari mandatory clearances (IT, Admin, Finance, Manager) cleared
- **nextStatus:** `"fnf_in_progress"`
```json
{ "nextStatus": "fnf_in_progress" }
```

### Step 7: fnf_in_progress → completed
- **Condition:** FNF process ho chuka ho (processedOn set)
- **nextStatus:** `"completed"`
- **fnf:** Amounts bharo (salaryTillLWD, leaveEncashment, deductions, netPayable, etc.)
```json
{
  "nextStatus": "completed",
  "fnf": {
    "salaryTillLWD": 50000,
    "leaveEncashment": 5000,
    "deductions": 2000,
    "netPayable": 53000
  }
}
```
- Backend relieving/experience letter docs generate karta hai (absconding nahi to).

### Resignation – Cancel / Reject
- **initiated → cancelled:** `{ "nextStatus": "cancelled" }` (employee withdraw kare)
- **approval_pending → cancelled:** `{ "nextStatus": "cancelled" }`
- **approval_pending → rejected:** `{ "nextStatus": "rejected" }` (HR reject kare; approvalUpdates me HR rejected bhejna hoga)

---

## 2. TERMINATION (Company employee ko nikal rahi hai)

### Create (POST /employee-exits)
- **Required:** `employeeId`, `exitType: "termination"`, `reason`
- **Condition:** `lastWorkingDate` ya `immediateExit: true` (dono nahi to error)
- **Optional:** `noticeStartDate`, `lastWorkingDate`, `noticeRequired`, `noticeBuyout`, `buyoutAmount`, `immediateExit`
- **initiatedBy:** Frontend se HR/initiator ki ID bhejo (`initiatedBy`)

### Step 1: initiated → approved
- **Condition:** HR approval (sirf HR role wala employee approve karega)
- **nextStatus:** `"approved"`
- **approvalUpdates:** Sirf HR employee ki ID
```json
{
  "nextStatus": "approved",
  "approvalUpdates": [
    { "employeeId": "<hr_employeeId>", "status": "approved", "comments": "Termination approved" }
  ]
}
```

### Step 2: approved → notice_running
- **Condition:** Agar notice hai to `noticeStartDate`, `lastWorkingDate` set hon
- **Immediate termination:** Agar `immediateExit: true` aur `noticeRequired: false` hai to backend skip kar sakta hai notice checks
- **nextStatus:** `"notice_running"`
```json
{
  "nextStatus": "notice_running",
  "notice": {
    "noticeStartDate": "2026-02-14",
    "lastWorkingDate": "2026-02-28",
    "noticeRequired": true
  }
}
```
- Notice nahi hai to bhi `notice_running` pe aao, phir turant next step pe jaa sakte ho.

### Step 3: notice_running → clearance_in_progress
- **nextStatus:** `"clearance_in_progress"`
```json
{ "nextStatus": "clearance_in_progress" }
```

### Step 4: Clearances (Termination – 3 departments)
- **Mandatory:** IT, Admin, Finance (Manager clearance termination me nahi)
- Har department cleared karo (same pattern as resignation)
```json
{
  "nextStatus": "clearance_in_progress",
  "clearanceUpdates": [
    { "departmentId": "<IT_dept_id>", "cleared": true, "remarks": "Done" },
    { "departmentId": "<Admin_dept_id>", "cleared": true, "remarks": "Done" },
    { "departmentId": "<Finance_dept_id>", "cleared": true, "remarks": "Settlement done" }
  ]
}
```

### Step 5: clearance_in_progress → fnf_in_progress
- **nextStatus:** `"fnf_in_progress"`
```json
{ "nextStatus": "fnf_in_progress" }
```

### Step 6: fnf_in_progress → completed
- **nextStatus:** `"completed"` + **fnf** amounts
```json
{
  "nextStatus": "completed",
  "fnf": {
    "salaryTillLWD": 40000,
    "leaveEncashment": 0,
    "deductions": 5000,
    "netPayable": 35000
  }
}
```

### Termination – Cancel
- **initiated → cancelled:** `{ "nextStatus": "cancelled" }`

---

## 3. ABSCONDING (Employee bina bataye chala gaya)

### Create (POST /employee-exits)
- **Required:** `employeeId`, `exitType: "absconding"`, `reason`
- **Optional:** `initiatedBy` (HR/initiator ID)
- **Backend:** Approval rows seed nahi hote, interview nahi hota, relieving/experience letter nahi banta.

### Step 1: initiated → clearance_in_progress
- **nextStatus:** `"clearance_in_progress"`
- Koi approval nahi, seed hote hi direct clearance stage
```json
{ "nextStatus": "clearance_in_progress" }
```

### Step 2: Clearances (Absconding – 3 departments)
- **Mandatory:** IT, Admin, Finance (same as termination)
- Clearance updates bhejo
```json
{
  "nextStatus": "clearance_in_progress",
  "clearanceUpdates": [
    { "departmentId": "<IT_dept_id>", "cleared": true, "remarks": "Assets recovered" },
    { "departmentId": "<Admin_dept_id>", "cleared": true, "remarks": "" },
    { "departmentId": "<Finance_dept_id>", "cleared": true, "remarks": "Deductions applied" }
  ]
}
```

### Step 3: clearance_in_progress → fnf_in_progress
- **nextStatus:** `"fnf_in_progress"`
```json
{ "nextStatus": "fnf_in_progress" }
```

### Step 4: fnf_in_progress → completed
- **nextStatus:** `"completed"` + **fnf** (netPayable 0 ya deductions zyada ho sakte hain)
```json
{
  "nextStatus": "completed",
  "fnf": {
    "salaryTillLWD": 20000,
    "leaveEncashment": 0,
    "deductions": 25000,
    "assetRecovery": 5000,
    "netPayable": 0
  }
}
```
- Relieving/experience letter **nahi** banta absconding ke liye.

---

## Quick Reference – Status Flow

| Type         | Flow (statuses in order) |
|-------------|---------------------------|
| **Resignation**  | initiated → approval_pending → approved → notice_running → clearance_in_progress → fnf_in_progress → completed (cancel/reject possible at start) |
| **Termination**  | initiated → approved → notice_running → clearance_in_progress → fnf_in_progress → completed (cancel at initiated) |
| **Absconding**   | initiated → clearance_in_progress → fnf_in_progress → completed |

---

## Approval / Clearance Rules

| Type         | Who can approve              | Mandatory clearances      |
|-------------|------------------------------|----------------------------|
| Resignation | Manager + HR (dono approved) | IT, Admin, Finance, Manager |
| Termination | Sirf HR                       | IT, Admin, Finance         |
| Absconding  | Koi approval nahi             | IT, Admin, Finance         |

---

## DTO Fields Summary

- **approvalUpdates:** `employeeId` (approver ka employee ID), `status` ("approved" / "rejected"), `comments` (optional)
- **notice:** `noticeStartDate`, `lastWorkingDate`, `noticeRequired`, `noticeBuyout`, `buyoutAmount`, `immediateExit`
- **clearanceUpdates:** `departmentId`, `cleared` (true/false), `remarks` (optional)
- **fnf:** `salaryTillLWD`, `leaveEncashment`, `bonus`, `deductions`, `noticeRecovery`, `assetRecovery`, `netPayable`
