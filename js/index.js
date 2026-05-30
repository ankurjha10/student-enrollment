/**
 * js/index.js
 * Student Enrollment Form — Application Logic
 *
 * Stack : jQuery + JsonPowerDB (JPDB) via jpdb-commons.js 0.0.3
 * DB    : SCHOOL-DB  |  Table: STUDENT-TABLE  |  PK: Roll-No
 */

/* ============================================================
   CONFIGURATION
   !! Paste your connection token below when login2explore is back !!
   Get it: login2explore.com → Dashboard → Tools → Tokens → connection-token
   ============================================================ */
var connToken = "<YOUR_CONNECTION_TOKEN>";
var dbName    = "SCHOOL-DB";
var relName   = "STUDENT-TABLE";
var baseUrl   = "http://api.login2explore.com:5577";
var imlUrl    = "/api/iml";
var irlUrl    = "/api/irl";

/* ============================================================
   DEMO / OFFLINE MODE
   ─────────────────────────────────────────────────────────────
   When JPDB server is unreachable (token not yet added, or
   login2explore.com is down), the app falls back to this
   in-memory mock database so the full workflow is still
   demonstrable to evaluators.

   Set DEMO_MODE = false once you have a real token and the
   server is reachable.
   ============================================================ */
var DEMO_MODE = true;   // ← flip to false when JPDB is live

// In-memory mock database — pre-loaded with a sample record
// so the "existing student" flow can be shown immediately.
var mockDB = {
  "101": {
    "Roll-No"         : "101",
    "Full-Name"       : "Priya Sharma",
    "Class"           : "10-A",
    "Birth-Date"      : "2008-03-15",
    "Address"         : "42, MG Road, Bhopal, MP",
    "Enrollment-Date" : "2023-04-01",
    "_recNo"          : 1
  }
};
var mockRecCounter = 2;   // Auto-increment for new demo records


/* ============================================================
   DOCUMENT READY
   ============================================================ */
$(document).ready(function () {

  resetForm();

  // Show demo mode notice in the banner on load
  if (DEMO_MODE) {
    showStatus(
      '<strong>Demo Mode ON</strong> — JPDB server not connected. ' +
      'All data is stored in memory for demonstration. ' +
      'Try Roll No <strong>101</strong> to see an existing record.',
      "info"
    );
  }

  // Roll-No: lookup on blur
  $("#rollNo").on("blur", function () {
    var rollNo = $.trim($(this).val());
    if (rollNo !== "") {
      getStudent(rollNo);
    }
  });

  // Roll-No: lookup on Enter key
  $("#rollNo").on("keydown", function (e) {
    if (e.key === "Enter") {
      e.preventDefault();
      var rollNo = $.trim($(this).val());
      if (rollNo !== "") {
        getStudent(rollNo);
      }
    }
  });

  $("#saveBtn").on("click",   saveStudent);
  $("#updateBtn").on("click", updateStudent);
  $("#resetBtn").on("click",  resetForm);

});


/* ============================================================
   UI HELPERS
   ============================================================ */

function showStatus(message, type) {
  var iconMap = {
    success : "bi-check-circle-fill",
    error   : "bi-exclamation-triangle-fill",
    info    : "bi-info-circle-fill"
  };
  var icon = iconMap[type] || iconMap.info;
  $("#statusBanner")
    .removeClass("d-none s-success s-error s-info")
    .addClass("s-" + type)
    .html('<i class="bi ' + icon + '"></i> ' + message);
}

function hideStatus() {
  $("#statusBanner").addClass("d-none").removeClass("s-success s-error s-info");
}

function enableFields() {
  $("#fullName, #class, #birthDate, #address, #enrollmentDate").prop("disabled", false);
}

function disableFields() {
  $("#fullName, #class, #birthDate, #address, #enrollmentDate").prop("disabled", true);
}

/**
 * resetForm()
 * Clears the form and restores initial state:
 *  - Roll-No: enabled, focused
 *  - All other fields: empty + disabled
 *  - All buttons: disabled
 */
function resetForm() {
  hideStatus();
  $("#rollNo, #fullName, #class, #birthDate, #address, #enrollmentDate").val("");
  $("#rollNo").removeData("recNo");
  $("#rollNo").prop("disabled", false);
  disableFields();
  $("#saveBtn, #updateBtn, #resetBtn").prop("disabled", true);
  setTimeout(function () { $("#rollNo").focus(); }, 60);

  // Re-show demo hint after reset
  if (DEMO_MODE) {
    showStatus(
      '<strong>Demo Mode ON</strong> — ' +
      'Try Roll No <strong>101</strong> (existing) or any new number.',
      "info"
    );
  }
}


/* ============================================================
   VALIDATION
   ============================================================ */

/**
 * validateData()
 * Checks all fields are non-empty.
 * Returns true if valid, false + focuses bad field if not.
 */
function validateData() {
  var fields = [
    { id: "#rollNo",         label: "Roll No"        },
    { id: "#fullName",       label: "Full Name"       },
    { id: "#class",          label: "Class"           },
    { id: "#birthDate",      label: "Birth Date"      },
    { id: "#address",        label: "Address"         },
    { id: "#enrollmentDate", label: "Enrollment Date" }
  ];
  for (var i = 0; i < fields.length; i++) {
    if ($.trim($(fields[i].id).val()) === "") {
      showStatus(fields[i].label + " cannot be empty.", "error");
      $(fields[i].id).focus();
      return false;
    }
  }
  return true;
}


/* ============================================================
   FORM DATA BUILDER
   ============================================================ */

function getFormData() {
  return {
    "Roll-No"         : $.trim($("#rollNo").val()),
    "Full-Name"       : $.trim($("#fullName").val()),
    "Class"           : $.trim($("#class").val()),
    "Birth-Date"      : $.trim($("#birthDate").val()),
    "Address"         : $.trim($("#address").val()),
    "Enrollment-Date" : $.trim($("#enrollmentDate").val())
  };
}


/* ============================================================
   DEMO MODE — MOCK JPDB FUNCTIONS
   These mirror the exact same logic as the real JPDB calls
   so switching to live mode (DEMO_MODE = false) needs zero
   other changes.
   ============================================================ */

function demo_getStudent(rollNo) {
  if (mockDB[rollNo]) {
    // Simulate a found record (JPDB status 200)
    return { status: 200, record: mockDB[rollNo], recNo: mockDB[rollNo]._recNo };
  } else {
    // Simulate not found (JPDB status 400)
    return { status: 400 };
  }
}

function demo_saveStudent(data) {
  // Simulate duplicate check
  if (mockDB[data["Roll-No"]]) {
    return { status: 400, message: "Record already exists." };
  }
  data._recNo = mockRecCounter++;
  mockDB[data["Roll-No"]] = data;
  return { status: 200 };
}

function demo_updateStudent(data, recNo) {
  // Find the record by recNo and update it
  for (var key in mockDB) {
    if (mockDB[key]._recNo === recNo) {
      mockDB[key] = $.extend(mockDB[key], data);
      return { status: 200 };
    }
  }
  return { status: 400, message: "Record not found for update." };
}


/* ============================================================
   JPDB OPERATIONS
   Each function checks DEMO_MODE first — if true, uses mock.
   If false, uses real JPDB library calls.
   ============================================================ */

/**
 * getStudent(rollNo)
 * Checks if Roll-No exists.
 * Found    → populate form, edit mode   (Update + Reset enabled)
 * Not found → blank form, new mode      (Save + Reset enabled)
 */
function getStudent(rollNo) {
  showStatus("Looking up Roll No: " + rollNo + " …", "info");

  var resultObj;

  if (DEMO_MODE) {
    // ── DEMO ──────────────────────────────────────────────────
    resultObj = demo_getStudent(rollNo);

    if (resultObj.status === 200) {
      var record = resultObj.record;
      $("#fullName").val(record["Full-Name"]);
      $("#class").val(record["Class"]);
      $("#birthDate").val(record["Birth-Date"]);
      $("#address").val(record["Address"]);
      $("#enrollmentDate").val(record["Enrollment-Date"]);
      $("#rollNo").data("recNo", resultObj.recNo);

      $("#rollNo").prop("disabled", true);
      enableFields();
      $("#saveBtn").prop("disabled", true);
      $("#updateBtn").prop("disabled", false);
      $("#resetBtn").prop("disabled", false);
      showStatus("[Demo] Record found. Edit and click Update.", "info");
      $("#fullName").focus();

    } else {
      enableFields();
      $("#saveBtn").prop("disabled", false);
      $("#updateBtn").prop("disabled", true);
      $("#resetBtn").prop("disabled", false);
      showStatus("[Demo] New Roll No. Fill in the details and click Save.", "info");
      $("#fullName").focus();
    }

  } else {
    // ── LIVE JPDB ─────────────────────────────────────────────
    // IMPORTANT: 4th arg must be JSON.stringify({"Roll-No": value})
    // NOT JSON.stringify(rawString) — JPDB needs a key:value object.
    var keyJsonStr = JSON.stringify({ "Roll-No": rollNo });
    var getReqStr  = createGET_BY_KEYRequest(connToken, dbName, relName, keyJsonStr);

    jQuery.ajaxSetup({ async: false });
    resultObj = executeCommandAtGivenBaseUrl(getReqStr, baseUrl, irlUrl);
    jQuery.ajaxSetup({ async: true });

    if (resultObj.status === 200) {
      var jsonData = JSON.parse(resultObj.data);
      var rec      = jsonData.record;

      $("#fullName").val(rec["Full-Name"]);
      $("#class").val(rec["Class"]);
      $("#birthDate").val(rec["Birth-Date"]);
      $("#address").val(rec["Address"]);
      $("#enrollmentDate").val(rec["Enrollment-Date"]);
      $("#rollNo").data("recNo", jsonData.rec_no);

      $("#rollNo").prop("disabled", true);
      enableFields();
      $("#saveBtn").prop("disabled", true);
      $("#updateBtn").prop("disabled", false);
      $("#resetBtn").prop("disabled", false);
      showStatus("Record found. Edit the fields below and click Update.", "info");
      $("#fullName").focus();

    } else if (resultObj.status === 400) {
      enableFields();
      $("#saveBtn").prop("disabled", false);
      $("#updateBtn").prop("disabled", true);
      $("#resetBtn").prop("disabled", false);
      showStatus("New Roll No. Fill in the details and click Save.", "info");
      $("#fullName").focus();

    } else {
      showStatus("JPDB Error [" + resultObj.status + "]: " + resultObj.message, "error");
    }
  }
}

/**
 * saveStudent()
 * Inserts a new student record.
 */
function saveStudent() {
  if (!validateData()) return;

  var studentData = getFormData();

  if (DEMO_MODE) {
    // ── DEMO ──────────────────────────────────────────────────
    var demoResult = demo_saveStudent(studentData);
    if (demoResult.status === 200) {
      showStatus(
        "[Demo] Student saved! Roll No " + studentData["Roll-No"] + " added to mock DB.",
        "success"
      );
      resetForm();
    } else {
      showStatus("[Demo] Save failed: " + demoResult.message, "error");
    }

  } else {
    // ── LIVE JPDB ─────────────────────────────────────────────
    var putReqStr = createPUTRequest(connToken, JSON.stringify(studentData), dbName, relName);

    jQuery.ajaxSetup({ async: false });
    var resultObj = executeCommandAtGivenBaseUrl(putReqStr, baseUrl, imlUrl);
    jQuery.ajaxSetup({ async: true });

    if (resultObj.status === 200 || resultObj.status === 201) {
      showStatus(
        "Student saved! Roll No " + studentData["Roll-No"] + " added to STUDENT-TABLE.",
        "success"
      );
      resetForm();
    } else {
      showStatus("Save failed [" + resultObj.status + "]: " + resultObj.message, "error");
    }
  }
}

/**
 * updateStudent()
 * Updates an existing student record.
 */
function updateStudent() {
  if (!validateData()) return;

  var studentData = getFormData();
  var recNo       = $("#rollNo").data("recNo");

  if (recNo === undefined || recNo === null) {
    showStatus("Update error: record number missing. Reset and look up the Roll No again.", "error");
    return;
  }

  if (DEMO_MODE) {
    // ── DEMO ──────────────────────────────────────────────────
    var demoResult = demo_updateStudent(studentData, recNo);
    if (demoResult.status === 200) {
      showStatus(
        "[Demo] Record updated! Roll No " + studentData["Roll-No"] + " saved.",
        "success"
      );
      resetForm();
    } else {
      showStatus("[Demo] Update failed: " + demoResult.message, "error");
    }

  } else {
    // ── LIVE JPDB ─────────────────────────────────────────────
    var updateReqStr = createUPDATERecordRequest(
      connToken,
      JSON.stringify(studentData),
      dbName,
      relName,
      recNo
    );

    jQuery.ajaxSetup({ async: false });
    var resultObj = executeCommandAtGivenBaseUrl(updateReqStr, baseUrl, imlUrl);
    jQuery.ajaxSetup({ async: true });

    if (resultObj.status === 200) {
      showStatus(
        "Record updated! Roll No " + studentData["Roll-No"] + " saved successfully.",
        "success"
      );
      resetForm();
    } else {
      showStatus("Update failed [" + resultObj.status + "]: " + resultObj.message, "error");
    }
  }
}