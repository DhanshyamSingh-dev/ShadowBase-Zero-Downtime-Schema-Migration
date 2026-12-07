
const API_BASE_URL = "http://localhost:8080";


// =====================================
// SIDEBAR NAVIGATION
// =====================================

const menuItems = document.querySelectorAll(".sidebar nav a");
const pages = document.querySelectorAll(".page");

menuItems.forEach(item => {

    item.addEventListener("click", function(event) {

        event.preventDefault();

        pages.forEach(page => {
            page.classList.add("hidden");
        });

        menuItems.forEach(link => {
            link.classList.remove("active");
        });

        const pageId = this.dataset.page;
        const selectedPage = document.getElementById(pageId);

        if (!selectedPage) return;

        selectedPage.classList.remove("hidden");
        this.classList.add("active");

        if (pageId === "schema") {
            loadSchema();
        }

        if (pageId === "history") {
            loadHistory();
        }

        if (pageId === "explorer") {
            loadExplorer();
        }

    });

});


// =====================================
// DASHBOARD DATA
// =====================================

async function loadDashboard() {

    const databaseStatus = document.getElementById("databaseStatus");
    const totalTables = document.getElementById("totalTables");

    try {

        const databaseResponse = await fetch(
            `${API_BASE_URL}/api/migrations/database`
        );

        if (!databaseResponse.ok) {
            throw new Error("Database connection failed");
        }

        const databaseData = await databaseResponse.json();

        databaseStatus.textContent = databaseData.status;
        databaseStatus.style.color = "#16a34a";


        const schemaResponse = await fetch(
            `${API_BASE_URL}/api/schema/tables`
        );

        if (!schemaResponse.ok) {
            throw new Error("Schema loading failed");
        }

        const tables = await schemaResponse.json();

        totalTables.textContent = tables.length;

    }

    catch (error) {

        console.error("Dashboard Error:", error);

        databaseStatus.textContent = "Disconnected";
        databaseStatus.style.color = "#dc2626";

        totalTables.textContent = "Unavailable";

    }

}


// =====================================
// SCHEMA READER
// =====================================

async function loadSchema() {

    const schemaContainer = document.getElementById("schemaContainer");

    schemaContainer.innerHTML = "<p>Loading database schema...</p>";

    try {

        const response = await fetch(
            `${API_BASE_URL}/api/schema/tables`
        );

        if (!response.ok) {
            throw new Error("Unable to load schema");
        }

        const tables = await response.json();

        if (!Array.isArray(tables) || tables.length === 0) {

            schemaContainer.innerHTML =
                "<p>No database tables found.</p>";

            return;
        }

        schemaContainer.innerHTML = "";

        tables.forEach(table => {

            const card = document.createElement("div");
            card.className = "schema-card";

            const heading = document.createElement("h3");
            heading.textContent = table.tableName;

            card.appendChild(heading);

            const tableElement = document.createElement("table");

            const thead = document.createElement("thead");

            thead.innerHTML = `
                <tr>
                    <th>Column</th>
                    <th>Data Type</th>
                    <th>Length</th>
                    <th>Nullable</th>
                </tr>
            `;

            tableElement.appendChild(thead);

            const tbody = document.createElement("tbody");

            (table.columns || []).forEach(column => {

                const row = document.createElement("tr");

                const columnName = document.createElement("td");
                columnName.textContent = column.columnName;

                const dataType = document.createElement("td");
                dataType.textContent = column.dataType;

                const length = document.createElement("td");

                length.textContent =
                    column.length !== null && column.length !== undefined
                        ? column.length
                        : "-";

                const nullable = document.createElement("td");

                nullable.textContent =
                    column.nullable ? "YES" : "NO";

                row.appendChild(columnName);
                row.appendChild(dataType);
                row.appendChild(length);
                row.appendChild(nullable);

                tbody.appendChild(row);

            });

            tableElement.appendChild(tbody);
            card.appendChild(tableElement);

            schemaContainer.appendChild(card);

        });

    }

    catch (error) {

        console.error("Schema Error:", error);

        schemaContainer.innerHTML =
            "<p>Unable to load database schema. Please check backend connection.</p>";

    }

}


// =====================================
// REFRESH SCHEMA BUTTON
// =====================================

const refreshButton = document.getElementById("refreshSchema");

if (refreshButton) {

    refreshButton.addEventListener("click", loadSchema);

}



// =====================================
// DATABASE CONNECTION FORM
// =====================================

const connectionForm = document.getElementById("connectionForm");

if (connectionForm) {

    connectionForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const host = document.getElementById("host").value.trim();
        const port = Number(document.getElementById("port").value);
        const database = document.getElementById("database").value.trim();
        const username = document.getElementById("username").value.trim();

        const passwordInput = document.getElementById("password");
        const password = passwordInput.value;

        const message = document.getElementById("connectionMessage");
        const button = connectionForm.querySelector(
            'button[type="submit"]'
        );

        if (!host || !port || !database || !username || !password) {

            message.textContent = "Please fill all required fields!";
            message.style.color = "#dc2626";

            return;
        }

        message.textContent = "Testing database connection...";
        message.style.color = "#0284c7";

        button.disabled = true;
        button.textContent = "Testing Connection...";

        try {

            const response = await fetch(
                `${API_BASE_URL}/api/database/test-connection`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        host: host,
                        port: port,
                        database: database,
                        username: username,
                        password: password
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Invalid connection details."
                );
            }

            if (data.connected) {

                message.textContent =
                    `Connected Successfully: ${data.databaseName}`;

                message.style.color = "#16a34a";

            } else {

                message.textContent = data.message;
                message.style.color = "#dc2626";
            }

        } catch (error) {

            console.error("Connection Error:", error);

            message.textContent =
                error.message || "Unable to test database connection.";

            message.style.color = "#dc2626";

        } finally {

            passwordInput.value = "";

            button.disabled = false;

            button.innerHTML =
                '<i class="fa-solid fa-plug"></i> Test Connection';
        }

    });

}


// =====================================
// INITIAL DASHBOARD LOAD
// =====================================

loadDashboard();


// =====================================
// SCHEMA COMPARISON FUNCTIONALITY
// =====================================

const compareSchemaBtn = document.getElementById("compareSchemaBtn");

if (compareSchemaBtn) {

    compareSchemaBtn.addEventListener("click", async function () {

        const schemaName =
            document.getElementById("targetSchemaName").value.trim();

        const jsonInput =
            document.getElementById("targetSchemaJson").value.trim();

        const message =
            document.getElementById("comparisonMessage");

        const results =
            document.getElementById("comparisonResults");

        const differencesContainer =
            document.getElementById("differencesContainer");

        const migrationPlanContainer =
            document.getElementById("migrationPlanContainer");

        const validationErrorsContainer =
            document.getElementById("validationErrorsContainer");

        if (!schemaName || !jsonInput) {

            message.textContent =
                "Please enter schema name and target schema JSON.";

            message.style.color = "red";
            return;
        }

        let targetSchema;

        try {

            targetSchema = JSON.parse(jsonInput);

        } catch (error) {

            message.textContent =
                "Invalid JSON! Please check your JSON format.";

            message.style.color = "red";
            return;
        }

        targetSchema.schemaName = schemaName;

        if (!Array.isArray(targetSchema.tables)) {

            message.textContent =
                "Target schema must contain a tables array.";

            message.style.color = "red";
            return;
        }

        compareSchemaBtn.disabled = true;
        compareSchemaBtn.textContent = "Comparing...";

        message.textContent = "Comparing schemas with backend...";
        message.style.color = "#0284c7";

        results.classList.add("hidden");

        try {

            const response = await fetch(
                `${API_BASE_URL}/api/schema/compare`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(targetSchema)
                }
            );

            if (!response.ok) {
                throw new Error(`Server error: ${response.status}`);
            }

            const data = await response.json();

            differencesContainer.replaceChildren();
            migrationPlanContainer.replaceChildren();
            validationErrorsContainer.replaceChildren();

            if (data.differences && data.differences.length > 0) {

                data.differences.forEach(difference => {

                    const item = document.createElement("div");
                    item.className = "schema-card";

                    item.textContent =
                        typeof difference === "string"
                            ? difference
                            : JSON.stringify(difference, null, 2);

                    differencesContainer.appendChild(item);

                });

            } else {

                differencesContainer.textContent =
                    "No schema differences found.";

            }

            if (data.migrationPlan && data.migrationPlan.length > 0) {

                data.migrationPlan.forEach((plan, index) => {

                    const item = document.createElement("div");
                    item.className = "schema-card";

                    item.textContent = `${index + 1}. ${plan}`;

                    migrationPlanContainer.appendChild(item);

                });

            } else {

                migrationPlanContainer.textContent =
                    "No migration steps required.";

            }

            if (data.validationErrors && data.validationErrors.length > 0) {

                data.validationErrors.forEach(error => {

                    const item = document.createElement("div");
                    item.className = "schema-card";

                    item.textContent = error;

                    validationErrorsContainer.appendChild(item);

                });

            } else {

                validationErrorsContainer.textContent =
                    "No validation errors found.";

            }

            results.classList.remove("hidden");

            message.textContent =
                "Schema comparison completed successfully!";

            message.style.color = "green";

        } catch (error) {

            console.error("Schema comparison error:", error);

            message.textContent =
                "Comparison failed! Check backend connection and console.";

            message.style.color = "red";

        } finally {

            compareSchemaBtn.disabled = false;
            compareSchemaBtn.textContent = "Compare Schema";

        }

    });

}

// LOAD CURRENT DATABASE SCHEMA

const loadCurrentSchemaBtn =
    document.getElementById("loadCurrentSchemaBtn");

if (loadCurrentSchemaBtn) {

    loadCurrentSchemaBtn.addEventListener("click", async function () {

        const schemaName =
            document.getElementById("targetSchemaName").value.trim();

        const jsonInput =
            document.getElementById("targetSchemaJson");

        const message =
            document.getElementById("loadSchemaMessage");

        if (!schemaName) {
            message.textContent = "Please enter schema name.";
            message.style.color = "red";
            return;
        }

        loadCurrentSchemaBtn.disabled = true;
        loadCurrentSchemaBtn.textContent = "Loading Schema...";

        try {

            const response = await fetch(
                `${API_BASE_URL}/api/migrations/schema/tables`
            );

            if (!response.ok) {
                throw new Error(`Server error: ${response.status}`);
            }

            const tables = await response.json();

            if (!Array.isArray(tables)) {
                throw new Error("Invalid schema response.");
            }

            const targetSchema = {
                schemaName: schemaName,
                tables: tables
            };

            jsonInput.value =
                JSON.stringify(targetSchema, null, 2);

            message.textContent =
                `Schema loaded successfully! ${tables.length} tables found.`;

            message.style.color = "green";

        } catch (error) {

            console.error(error);

            message.textContent = "Failed to load schema.";
            message.style.color = "red";

        } finally {

            loadCurrentSchemaBtn.disabled = false;
            loadCurrentSchemaBtn.textContent = "Load Current Schema";

        }

    });

}

// =====================================
// LOAD CURRENT MIGRATION DATABASE SCHEMA
// =====================================

const plannerLoadCurrentSchemaBtn =
    document.getElementById("plannerLoadCurrentSchemaBtn");

if (plannerLoadCurrentSchemaBtn) {

    plannerLoadCurrentSchemaBtn.addEventListener("click", async function () {

        const schemaName =
            document.getElementById("plannerSchemaName").value.trim();

        const jsonInput =
            document.getElementById("plannerSchemaJson");

        const message =
            document.getElementById("plannerLoadSchemaMessage");

        if (!schemaName) {
            message.textContent = "Please enter schema name.";
            message.style.color = "red";
            return;
        }

        plannerLoadCurrentSchemaBtn.disabled = true;

        plannerLoadCurrentSchemaBtn.innerHTML =
            '<i class="fa-solid fa-spinner fa-spin"></i> Loading Schema...';

        message.textContent = "Fetching migration database schema...";
        message.style.color = "#0284c7";

        try {

            const response = await fetch(
                `${API_BASE_URL}/api/migrations/schema/tables`
            );

            if (!response.ok) {
                throw new Error(`Server error: ${response.status}`);
            }

            const tables = await response.json();

            if (!Array.isArray(tables)) {
                throw new Error("Invalid schema response.");
            }

            const targetSchema = {
                schemaName: schemaName,
                tables: tables
            };

            jsonInput.value =
                JSON.stringify(targetSchema, null, 2);

            message.textContent =
                `Schema loaded successfully! ${tables.length} tables found.`;

            message.style.color = "green";

        } catch (error) {

            console.error("Planner Schema Loading Error:", error);

            message.textContent =
                "Failed to load migration database schema.";

            message.style.color = "red";

        } finally {

            plannerLoadCurrentSchemaBtn.disabled = false;

            plannerLoadCurrentSchemaBtn.innerHTML =
                '<i class="fa-solid fa-database"></i> Load Current Schema';

        }

    });

}


// =====================================
// MIGRATION PLANNER FUNCTIONALITY
// =====================================

const generatePlanBtn = document.getElementById("generatePlanBtn");

if (generatePlanBtn) {

    generatePlanBtn.addEventListener("click", async function () {

        const schemaName = document
            .getElementById("plannerSchemaName")
            .value.trim();

        const jsonInput = document
            .getElementById("plannerSchemaJson")
            .value.trim();

        const message = document.getElementById("plannerMessage");
        const results = document.getElementById("plannerResults");

        const differencesContainer =
            document.getElementById("plannerDifferences");

        const sqlContainer =
            document.getElementById("plannerSql");

        const errorsContainer =
            document.getElementById("plannerErrors");

        if (!schemaName || !jsonInput) {

            message.textContent =
                "Please enter schema name and target schema JSON.";

            message.style.color = "red";
            return;
        }

        let targetSchema;

        try {

            targetSchema = JSON.parse(jsonInput);

        } catch (error) {

            message.textContent =
                "Invalid JSON! Please check your JSON format.";

            message.style.color = "red";
            return;
        }

        targetSchema.schemaName = schemaName;

        if (!Array.isArray(targetSchema.tables)) {

            message.textContent =
                "Target schema must contain a tables array.";

            message.style.color = "red";
            return;
        }

        generatePlanBtn.disabled = true;
        generatePlanBtn.textContent = "Generating Plan...";

        message.textContent = "Generating migration plan...";
        message.style.color = "#0284c7";

        results.classList.add("hidden");

        try {

            const response = await fetch(
                `${API_BASE_URL}/api/migrations/plan`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(targetSchema)
                }
            );

            if (!response.ok) {
                throw new Error(`Server error: ${response.status}`);
            }

            const data = await response.json();

            differencesContainer.replaceChildren();
            sqlContainer.replaceChildren();
            errorsContainer.replaceChildren();

            if (data.differences && data.differences.length > 0) {

                data.differences.forEach(difference => {

                    const item = document.createElement("div");
                    item.className = "schema-card";

                    item.textContent =
                        typeof difference === "string"
                            ? difference
                            : JSON.stringify(difference, null, 2);

                    differencesContainer.appendChild(item);

                });

            } else {

                differencesContainer.textContent =
                    "No schema differences found.";

            }

            if (data.migrationPlan && data.migrationPlan.length > 0) {

                data.migrationPlan.forEach((plan, index) => {

                    const item = document.createElement("div");
                    item.className = "schema-card";

                    item.textContent = `${index + 1}. ${plan}`;

                    sqlContainer.appendChild(item);

                });

            } else {

                sqlContainer.textContent =
                    "No migration steps required.";

            }

            if (data.validationErrors && data.validationErrors.length > 0) {

                data.validationErrors.forEach(error => {

                    const item = document.createElement("div");
                    item.className = "schema-card";

                    item.textContent = error;

                    errorsContainer.appendChild(item);

                });

            } else {

                errorsContainer.textContent =
                    "No validation errors found.";

            }

            results.classList.remove("hidden");

            message.textContent =
                "Migration plan generated successfully!";

            message.style.color = "green";

        } catch (error) {

            console.error("Migration Planner Error:", error);

            message.textContent =
                "Migration planning failed! Check backend connection and console.";

            message.style.color = "red";

        } finally {

            generatePlanBtn.disabled = false;
            generatePlanBtn.textContent = "Generate Migration Plan";

        }

    });

}


// =====================================
// MIGRATION HISTORY HELPERS
// =====================================

function formatHistoryDate(dateValue) {

    if (!dateValue) {
        return "Not available";
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
        return String(dateValue);
    }

    return date.toLocaleString();

}


function createHistoryDetail(label, value, extraClass = "") {

    const detail = document.createElement("div");
    detail.className = "history-detail";

    const labelElement = document.createElement("label");
    labelElement.textContent = label;

    const valueElement = document.createElement("p");

    valueElement.textContent =
        value === null || value === undefined || value === ""
            ? "Not available"
            : String(value);

    if (extraClass) {
        valueElement.classList.add(extraClass);
    }

    detail.appendChild(labelElement);
    detail.appendChild(valueElement);

    return detail;

}


// =====================================
// COPY MIGRATION ID
// =====================================

async function copyHistoryId(migrationId, button) {

    if (!migrationId) {
        return;
    }

    try {

        await navigator.clipboard.writeText(migrationId);
        button.textContent = "Copied!";

    } catch (error) {

        const temporaryInput = document.createElement("textarea");

        temporaryInput.value = migrationId;
        temporaryInput.style.position = "fixed";
        temporaryInput.style.opacity = "0";

        document.body.appendChild(temporaryInput);

        temporaryInput.select();

        try {

            const copied = document.execCommand("copy");

            button.textContent = copied
                ? "Copied!"
                : "Copy failed";

        } catch (copyError) {

            button.textContent = "Copy failed";

        } finally {

            temporaryInput.remove();

        }

    }

    window.setTimeout(() => {
        button.textContent = "Copy ID";
    }, 1800);

}



// =====================================
// LOAD MIGRATION HISTORY
// =====================================

async function loadHistory() {

    const historyContainer =
        document.getElementById("historyContainer");

    if (!historyContainer) {
        return;
    }

    historyContainer.replaceChildren();

    const loadingMessage = document.createElement("p");

    loadingMessage.textContent =
        "Loading migration history...";

    historyContainer.appendChild(loadingMessage);

    try {

        const response = await fetch(
            `${API_BASE_URL}/api/migrations/history`
        );

        if (!response.ok) {
            throw new Error(`Server error: ${response.status}`);
        }

        const history = await response.json();

        if (!Array.isArray(history)) {
            throw new Error("Invalid migration history response.");
        }

        const migrationCount =
            document.getElementById("migrationCount");

        if (migrationCount) {
            migrationCount.textContent = history.length;
        }

        const successfulCount = history.filter(record =>
            String(record.status || "").toUpperCase() === "SUCCESS"
        ).length;

        const failedCount = history.filter(record =>
            String(record.status || "").toUpperCase() === "FAILED"
        ).length;

        historyContainer.replaceChildren();

        // SUMMARY COUNTERS

        const stats = document.createElement("div");
        stats.className = "history-stats";

        const statItems = [

            {
                label: "Total Records",
                count: history.length,
                type: "total",
                note: "All migration runs"
            },

            {
                label: "Successful",
                count: successfulCount,
                type: "success",
                note: "Completed successfully"
            },

            {
                label: "Failed",
                count: failedCount,
                type: "failed",
                note: "Runs marked as failed"
            }

        ];

        statItems.forEach(item => {

            const card = document.createElement("div");
            card.className = "history-stat-card";

            const counter = document.createElement("div");
            counter.className = `history-counter ${item.type}`;

            const innerCounter = document.createElement("div");
            innerCounter.className = "history-counter-inner";
            innerCounter.textContent = item.count;

            counter.appendChild(innerCounter);

            const info = document.createElement("div");
            info.className = "history-stat-info";

            const title = document.createElement("h3");
            title.textContent = item.label;

            const note = document.createElement("p");
            note.textContent = item.note;

            info.appendChild(title);
            info.appendChild(note);

            card.appendChild(counter);
            card.appendChild(info);

            stats.appendChild(card);

        });

        historyContainer.appendChild(stats);

        // HISTORY TOOLBAR

        const toolbar = document.createElement("div");
        toolbar.className = "history-toolbar";

        const heading = document.createElement("h2");
        heading.textContent = "Migration Records";

        const refreshButton = document.createElement("button");
        refreshButton.type = "button";
        refreshButton.textContent = "Refresh History";

        refreshButton.addEventListener("click", loadHistory);

        toolbar.appendChild(heading);
        toolbar.appendChild(refreshButton);

        historyContainer.appendChild(toolbar);

        // EMPTY HISTORY

        if (history.length === 0) {

            const emptyMessage = document.createElement("div");

            emptyMessage.className = "history-record-card";

            emptyMessage.textContent =
                "No migration history found. Migration records will appear here after execution.";

            historyContainer.appendChild(emptyMessage);

            return;

        }

        // DISPLAY RECORDS

        history.forEach((record, index) => {

            const status =
                String(record.status || "UNKNOWN").toUpperCase();

            const isSuccess = status === "SUCCESS";
            const isFailed = status === "FAILED";

            const card = document.createElement("article");
            card.className = "history-record-card";

            if (isSuccess) {
                card.classList.add("is-success");
            }

            if (isFailed) {
                card.classList.add("is-failed");
            }

            const recordHeader = document.createElement("div");
            recordHeader.className = "history-record-header";

            const recordTitle = document.createElement("h3");

            const description =
                record.description || "MIGRATION";

            recordTitle.textContent =
                `#${record.id ?? index + 1} - ${description}`;

            const statusBadge = document.createElement("span");

            statusBadge.className =
                `history-status ${isSuccess ? "success" : isFailed ? "failed" : ""}`;

            statusBadge.textContent = status;

            recordHeader.appendChild(recordTitle);
            recordHeader.appendChild(statusBadge);

            card.appendChild(recordHeader);

            // MIGRATION UUID

            const migrationId = record.migrationId || "";

            const idDetail = createHistoryDetail(
                "Migration ID",
                migrationId || "Not available",
                "history-uuid"
            );

            if (migrationId) {

                const copyButton = document.createElement("button");

                copyButton.type = "button";
                copyButton.textContent = "Copy ID";
                copyButton.style.marginTop = "10px";

                copyButton.addEventListener("click", () => {
                    copyHistoryId(migrationId, copyButton);
                });

                idDetail.appendChild(copyButton);

            }

            card.appendChild(idDetail);

            // MIGRATION DETAILS

            const details = document.createElement("div");
            details.className = "history-details";

            details.appendChild(
                createHistoryDetail("Description", description)
            );

            details.appendChild(
                createHistoryDetail(
                    "Start Time",
                    formatHistoryDate(record.startTime)
                )
            );

            details.appendChild(
                createHistoryDetail(
                    "End Time",
                    formatHistoryDate(record.endTime)
                )
            );

            details.appendChild(
                createHistoryDetail(
                    "Created At",
                    formatHistoryDate(record.createdAt)
                )
            );

            card.appendChild(details);

            // SQL SUMMARY

            const sqlSection = document.createElement("div");
            sqlSection.className = "history-sql";

            const sqlHeading = document.createElement("h4");
            sqlHeading.textContent = "SQL Summary";

            const sqlBlock = document.createElement("pre");

            sqlBlock.textContent =
                record.sqlSummary ||
                "No SQL statements recorded for this migration.";

            sqlSection.appendChild(sqlHeading);
            sqlSection.appendChild(sqlBlock);

            card.appendChild(sqlSection);

            // VIEW DETAILS BUTTON

            const viewButton = document.createElement("button");

            viewButton.type = "button";
            viewButton.textContent = "View Details";
            viewButton.className = "history-view-details";

            viewButton.addEventListener("click", () => {
                openHistoryDetails(record.id, viewButton);
            });

            card.appendChild(viewButton);

            historyContainer.appendChild(card);

        });

    }

    catch (error) {

        console.error("Migration History Error:", error);

        historyContainer.replaceChildren();

        const errorMessage = document.createElement("p");

        errorMessage.textContent =
            "Unable to load migration history. Please check backend connection.";

        errorMessage.style.color = "#dc2626";

        const retryButton = document.createElement("button");

        retryButton.type = "button";
        retryButton.textContent = "Try Again";

        retryButton.addEventListener("click", loadHistory);

        historyContainer.appendChild(errorMessage);
        historyContainer.appendChild(retryButton);

    }

}

// =====================================
// OPEN MIGRATION HISTORY DETAILS
// =====================================

async function openHistoryDetails(id, button) {

    try {

        button.disabled = true;
        button.textContent = "Loading...";

        const response = await fetch(
            `${API_BASE_URL}/api/migrations/history/${id}`
        );

        if (!response.ok) {
            throw new Error("Unable to fetch migration details.");
        }

        const record = await response.json();

        renderHistoryDetails(record);

    }

    catch (error) {

        console.error("History Details Error:", error);

        alert(error.message);

    }

    finally {

        button.disabled = false;
        button.textContent = "View Details";

    }

}


// =====================================
// RENDER MIGRATION HISTORY DETAILS
// =====================================

function renderHistoryDetails(record) {

    // MODAL OVERLAY

    const overlay = document.createElement("div");

    overlay.id = "historyDetailsModal";

    overlay.style.cssText = `
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.75);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 9999;
        padding: 20px;
    `;

    // MODAL CONTAINER

    const modal = document.createElement("div");

    modal.style.cssText = `
        background: #111827;
        color: #f9fafb;
        width: 100%;
        max-width: 750px;
        max-height: 85vh;
        overflow-y: auto;
        border-radius: 14px;
        padding: 25px;
        border: 1px solid #374151;
        box-shadow: 0 20px 50px rgba(0,0,0,0.5);
    `;

    // DETAIL HELPER

    function createDetail(label, value) {

        const section = document.createElement("div");

        section.style.cssText = `
            margin-bottom: 18px;
        `;

        const heading = document.createElement("h4");

        heading.textContent = label;

        heading.style.cssText = `
            color: #9ca3af;
            margin-bottom: 7px;
            font-size: 13px;
        `;

        const content = document.createElement("div");

        content.textContent =
            value === null || value === undefined || value === ""
                ? "Not available"
                : value;

        content.style.cssText = `
            background: #1f2937;
            padding: 12px;
            border-radius: 8px;
            font-size: 14px;
            white-space: pre-wrap;
            overflow-wrap: anywhere;
        `;

        section.appendChild(heading);
        section.appendChild(content);

        return section;

    }

    // MODAL TITLE

    const title = document.createElement("h2");

    title.textContent = "Migration Details";

    title.style.marginBottom = "20px";

    // STATUS BADGE

    const status = document.createElement("div");

    status.textContent =
        `Status: ${record.status || "UNKNOWN"}`;

    status.style.cssText = `
        display: inline-block;
        padding: 7px 14px;
        border-radius: 20px;
        background: ${
            record.status === "SUCCESS" ? "#14532d" : "#7f1d1d"
        };
        color: white;
        margin-bottom: 20px;
        font-weight: bold;
    `;

    // CLOSE BUTTON

    const closeButton = document.createElement("button");

    closeButton.textContent = "Close";

    closeButton.style.cssText = `
        background: #374151;
        color: white;
        border: none;
        padding: 10px 20px;
        border-radius: 7px;
        cursor: pointer;
        margin-top: 10px;
    `;

    closeButton.addEventListener("click", () => {
        overlay.remove();
    });

    // MODAL CONTENT

    modal.append(

        title,

        status,

        createDetail("History ID", record.id),

        createDetail("Migration ID", record.migrationId),

        createDetail(
            "Migration Type",
            record.description || record.migrationType
        ),

        createDetail("Start Time", record.startTime),

        createDetail("End Time", record.endTime),

        createDetail("Created At", record.createdAt),

        createDetail("Error Message", record.errorMessage),

        createDetail("SQL Summary", record.sqlSummary),

        createDetail(
            "Executed SQL Statements",
            record.executedStatements
        ),

        createDetail(
            "Verification Message",
            record.verificationMessage
        ),

        closeButton

    );

    // CLOSE ON OUTSIDE CLICK

    overlay.appendChild(modal);

    overlay.addEventListener("click", (event) => {

        if (event.target === overlay) {
            overlay.remove();
        }

    });

    // CLOSE ON ESCAPE KEY

    document.addEventListener("keydown", function closeOnEscape(event) {

        if (event.key === "Escape") {

            overlay.remove();

            document.removeEventListener(
                "keydown",
                closeOnEscape
            );

        }

    });

    document.body.appendChild(overlay);

}

// =====================================
// DATABASE EXPLORER HELPERS
// =====================================

// Create safe text elements

function createExplorerMessage(message, className = "") {

    const paragraph = document.createElement("p");

    paragraph.textContent = message;

    if (className) {
        paragraph.className = className;
    }

    return paragraph;

}


// =====================================
// RENDER DATABASE TABLES
// =====================================

function renderExplorerTables(container, tables) {

    container.replaceChildren();

    if (!Array.isArray(tables) || tables.length === 0) {

        container.appendChild(
            createExplorerMessage("No database tables found.")
        );

        return;
    }

    tables.forEach(table => {

        const card = document.createElement("div");
        card.className = "schema-card";

        const heading = document.createElement("h3");

        heading.textContent = table.tableName || "Unnamed Table";

        card.appendChild(heading);

        const tableElement = document.createElement("table");

        const thead = document.createElement("thead");

        thead.innerHTML = `
            <tr>
                <th>Column Name</th>
                <th>Data Type</th>
                <th>Length</th>
                <th>Nullable</th>
            </tr>
        `;

        tableElement.appendChild(thead);

        const tbody = document.createElement("tbody");

        const columns = Array.isArray(table.columns)
            ? table.columns
            : [];

        columns.forEach(column => {

            const row = document.createElement("tr");

            const nameCell = document.createElement("td");
            nameCell.textContent = column.columnName || "-";

            const typeCell = document.createElement("td");
            typeCell.textContent = column.dataType || "-";

            const lengthCell = document.createElement("td");

            lengthCell.textContent =
                column.length !== null && column.length !== undefined
                    ? column.length
                    : "-";

            const nullableCell = document.createElement("td");

            nullableCell.textContent =
                column.nullable ? "YES" : "NO";

            row.appendChild(nameCell);
            row.appendChild(typeCell);
            row.appendChild(lengthCell);
            row.appendChild(nullableCell);

            tbody.appendChild(row);

        });

        tableElement.appendChild(tbody);

        card.appendChild(tableElement);

        container.appendChild(card);

    });

}


// =====================================
// LOAD SOURCE DATABASE TABLES
// =====================================

async function loadSourceExplorerTables() {

    const container =
        document.getElementById("sourceTablesContainer");

    if (!container) return;

    container.replaceChildren();

    container.appendChild(
        createExplorerMessage("Loading source database tables...")
    );

    try {

        const response = await fetch(
            `${API_BASE_URL}/api/schema/tables`
        );

        if (!response.ok) {
            throw new Error("Source schema request failed");
        }

        const tables = await response.json();

        renderExplorerTables(container, tables);

    }

    catch (error) {

        console.error("Source Explorer Error:", error);

        container.replaceChildren();

        container.appendChild(
            createExplorerMessage(
                "Unable to load source database tables. Check backend connection."
            )
        );

    }

}


// =====================================
// LOAD MIGRATION DATABASE TABLES
// =====================================

async function loadMigrationExplorerTables() {

    const container =
        document.getElementById("migrationTablesContainer");

    if (!container) return;

    container.replaceChildren();

    container.appendChild(
        createExplorerMessage("Loading migration database tables...")
    );

    try {

        const response = await fetch(
            `${API_BASE_URL}/api/migrations/schema/tables`
        );

        if (!response.ok) {
            throw new Error("Migration schema request failed");
        }

        const tables = await response.json();

        renderExplorerTables(container, tables);

    }

    catch (error) {

        console.error("Migration Explorer Error:", error);

        container.replaceChildren();

        container.appendChild(
            createExplorerMessage(
                "Unable to load migration database tables."
            )
        );

    }

}


// =====================================
// LOAD PRODUCT RECORDS
// =====================================

async function loadMigrationProducts() {

    const container =
        document.getElementById("migrationProductsContainer");

    if (!container) return;

    container.replaceChildren();

    container.appendChild(
        createExplorerMessage("Loading product records...")
    );

    try {

        const response = await fetch(
            `${API_BASE_URL}/api/migrations/database/products`
        );

        if (!response.ok) {
            throw new Error("Product records request failed");
        }

        const products = await response.json();

        container.replaceChildren();

        if (!Array.isArray(products) || products.length === 0) {

            container.appendChild(
                createExplorerMessage("No product records found.")
            );

            return;
        }

        // PRODUCT COUNT

        const count = document.createElement("p");

        count.textContent =
            `Total Products: ${products.length}`;

        count.className = "explorer-product-count";

        container.appendChild(count);

        // SEARCH INPUT

        const searchInput = document.createElement("input");

        searchInput.type = "search";
        searchInput.placeholder = "Search products by name...";
        searchInput.className = "explorer-product-search";

        container.appendChild(searchInput);

        // TABLE

        const tableWrapper = document.createElement("div");

        tableWrapper.className = "explorer-table-wrapper";

        const table = document.createElement("table");

        table.className = "explorer-product-table";

        const thead = document.createElement("thead");

        const headerRow = document.createElement("tr");

        ["ID", "Product Name", "Price", "Description"].forEach(label => {

            const th = document.createElement("th");
            th.textContent = label;

            headerRow.appendChild(th);

        });

        thead.appendChild(headerRow);

        const tbody = document.createElement("tbody");

        table.appendChild(thead);
        table.appendChild(tbody);

        tableWrapper.appendChild(table);

        container.appendChild(tableWrapper);

        // RENDER PRODUCTS

        function renderProducts(searchTerm = "") {

            tbody.replaceChildren();

            const filteredProducts = products.filter(product => {

                const name = String(product.product_name || "").toLowerCase();

                return name.includes(searchTerm.toLowerCase());

            });

            if (filteredProducts.length === 0) {

                const row = document.createElement("tr");

                const cell = document.createElement("td");

                cell.colSpan = 4;

                cell.textContent = "No matching products found.";

                row.appendChild(cell);

                tbody.appendChild(row);

                return;
            }

            filteredProducts.forEach(product => {

                const row = document.createElement("tr");

                const idCell = document.createElement("td");
                idCell.textContent = product.id ?? "-";

                const nameCell = document.createElement("td");
                nameCell.textContent = product.product_name ?? "-";

                const priceCell = document.createElement("td");
                priceCell.textContent =
                    product.price !== null && product.price !== undefined
                        ? `₹${product.price}`
                        : "-";

                const descriptionCell = document.createElement("td");

                descriptionCell.textContent =
                    product.description ?? "Not available";

                row.appendChild(idCell);
                row.appendChild(nameCell);
                row.appendChild(priceCell);
                row.appendChild(descriptionCell);

                tbody.appendChild(row);

            });

        }

        renderProducts();

        searchInput.addEventListener("input", function() {

            renderProducts(this.value.trim());

        });

    }

    catch (error) {

        console.error("Product Records Error:", error);

        container.replaceChildren();

        container.appendChild(
            createExplorerMessage(
                "Unable to load product records. Please check backend connection."
            )
        );

    }

}


// =====================================
// SOURCE USER RECORDS
// =====================================
async function loadSourceUsersMessage() {

    const container =
        document.getElementById("sourceUsersContainer");

    if (!container) return;

    container.replaceChildren();

    container.appendChild(
        createExplorerMessage("Loading source users...")
    );

    try {

        const response = await fetch(
            `${API_BASE_URL}/api/database/users`
        );

        if (!response.ok) {
            throw new Error("Failed to fetch source users.");
        }

        const users = await response.json();

        container.replaceChildren();

        if (users.length === 0) {
            container.appendChild(
                createExplorerMessage("No users found.")
            );
            return;
        }

        const count = document.createElement("p");
        count.className = "record-count";

        const searchInput = document.createElement("input");
        searchInput.type = "text";
        searchInput.placeholder = "Search users by name or email...";
        searchInput.className = "explorer-search";

        const tableContainer = document.createElement("div");

        function renderUsers(searchText = "") {

            tableContainer.replaceChildren();

            const filteredUsers = users.filter(user => {

                const name = (user.name || "").toLowerCase();
                const email = (user.email || "").toLowerCase();

                const search = searchText.toLowerCase();

                return name.includes(search) ||
                       email.includes(search);
            });

            count.textContent =
                `Showing ${filteredUsers.length} of ${users.length} Users`;

            if (filteredUsers.length === 0) {
                tableContainer.appendChild(
                    createExplorerMessage("No matching users found.")
                );
                return;
            }

            const table = document.createElement("table");
            table.className = "explorer-table";

            const thead = document.createElement("thead");
            thead.innerHTML = `
                <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Email</th>
                </tr>
            `;

            const tbody = document.createElement("tbody");

            filteredUsers.forEach(user => {

                const row = document.createElement("tr");

                const idCell = document.createElement("td");
                idCell.textContent = user.id;

                const nameCell = document.createElement("td");
                nameCell.textContent = user.name || "Not available";

                const emailCell = document.createElement("td");
                emailCell.textContent = user.email || "Not available";

                row.append(idCell, nameCell, emailCell);
                tbody.appendChild(row);
            });

            table.append(thead, tbody);
            tableContainer.appendChild(table);
        }

        searchInput.addEventListener("input", function () {
            renderUsers(this.value.trim());
        });

        container.append(count, searchInput, tableContainer);

        renderUsers();

    } catch (error) {

        container.replaceChildren();

        container.appendChild(
            createExplorerMessage(
                `Unable to load source users: ${error.message}`
            )
        );

        console.error("Source users error:", error);
    }
}

// =====================================
// MIGRATION USER RECORDS
// =====================================

function loadMigrationUsersMessage() {

    const container =
        document.getElementById("migrationUsersContainer");

    if (!container) return;

    container.replaceChildren();

    container.appendChild(
        createExplorerMessage(
            "No test_users table currently exists in shadowbase_migration_test."
        )
    );

}


// =====================================
// MAIN DATABASE EXPLORER
// =====================================

async function loadExplorer() {

    await Promise.all([
        loadSourceExplorerTables(),
        loadMigrationExplorerTables(),
        loadMigrationProducts(),
        loadSourceUsersMessage(),
        loadMigrationUsersMessage()
    ]);

}


// =====================================
// REFRESH EXPLORER BUTTON
// =====================================

const refreshExplorerBtn =
    document.getElementById("refreshExplorerBtn");

if (refreshExplorerBtn) {

    refreshExplorerBtn.addEventListener("click", async function () {

        const originalContent = this.innerHTML;

        this.disabled = true;
        this.innerHTML = `
            <i class="fa-solid fa-spinner fa-spin"></i>
            Refreshing...
        `;

        try {

            await loadExplorer();

        } finally {

            this.disabled = false;
            this.innerHTML = originalContent;

        }

    });

}


// =====================================
// INITIAL MIGRATION HISTORY LOAD
// =====================================

loadHistory();