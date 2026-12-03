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

        document.getElementById(pageId).classList.remove("hidden");

        this.classList.add("active");

        if (pageId === "schema") {
            loadSchema();
        }

        if (pageId === "history") {
            loadHistory();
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
        const port = document.getElementById("port").value.trim();
        const database = document.getElementById("database").value.trim();
        const username = document.getElementById("username").value.trim();

        const message = document.getElementById("connectionMessage");

        if (!host || !port || !database || !username) {

            message.textContent = "Please fill all required fields!";
            message.style.color = "red";

            return;

        }

        message.textContent =
            "Checking configured backend database...";

        message.style.color = "#0284c7";

        try {

            const response = await fetch(
                `${API_BASE_URL}/api/migrations/database`
            );

            if (!response.ok) {
                throw new Error("Database connection failed");
            }

            const data = await response.json();

            message.textContent =
                `Backend database connected: ${data.databaseName}`;

            message.style.color = "#16a34a";

            loadDashboard();

        }

        catch (error) {

            console.error("Connection Error:", error);

            message.textContent =
                "Unable to connect to backend database.";

            message.style.color = "#dc2626";

        }

    });

}


// =====================================
// INITIAL LOAD
// =====================================

loadDashboard();


// =====================================
// SCHEMA COMPARISON FUNCTIONALITY
// =====================================

const compareSchemaBtn = document.getElementById("compareSchemaBtn");

if (compareSchemaBtn) {

    compareSchemaBtn.addEventListener("click", async function () {

        const schemaName = document.getElementById("targetSchemaName").value.trim();

        const jsonInput = document.getElementById("targetSchemaJson").value.trim();

        const message = document.getElementById("comparisonMessage");

        const results = document.getElementById("comparisonResults");

        const differencesContainer = document.getElementById("differencesContainer");

        const migrationPlanContainer = document.getElementById("migrationPlanContainer");

        const validationErrorsContainer = document.getElementById("validationErrorsContainer");

        if (!schemaName || !jsonInput) {
            message.textContent = "Please enter schema name and target schema JSON.";
            message.style.color = "red";
            return;
        }

        let targetSchema;

        try {
            targetSchema = JSON.parse(jsonInput);
        } catch (error) {
            message.textContent = "Invalid JSON! Please check your JSON format.";
            message.style.color = "red";
            return;
        }

        targetSchema.schemaName = schemaName;

        if (!Array.isArray(targetSchema.tables)) {
            message.textContent = "Target schema must contain a tables array.";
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

                differencesContainer.textContent = "No schema differences found.";
            }

            if (data.migrationPlan && data.migrationPlan.length > 0) {

                data.migrationPlan.forEach((plan, index) => {

                    const item = document.createElement("div");
                    item.className = "schema-card";
                    item.textContent = `${index + 1}. ${plan}`;

                    migrationPlanContainer.appendChild(item);
                });

            } else {

                migrationPlanContainer.textContent = "No migration steps required.";
            }

            if (data.validationErrors && data.validationErrors.length > 0) {

                data.validationErrors.forEach(error => {

                    const item = document.createElement("div");
                    item.className = "schema-card";
                    item.textContent = error;

                    validationErrorsContainer.appendChild(item);
                });

            } else {

                validationErrorsContainer.textContent = "No validation errors found.";
            }

            results.classList.remove("hidden");

            message.textContent = "Schema comparison completed successfully!";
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
// MIGRATION HISTORY FUNCTIONALITY
// =====================================


// Format date and time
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


// Create history detail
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


// Copy Migration ID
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


        // =====================================
        // CALCULATE COUNTERS
        // =====================================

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


        // =====================================
        // SUMMARY COUNTER SECTION
        // =====================================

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

            counter.className =
                `history-counter ${item.type}`;


            const innerCounter = document.createElement("div");

            innerCounter.className =
                "history-counter-inner";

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


        // =====================================
        // HISTORY TOOLBAR
        // =====================================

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


        // =====================================
        // EMPTY HISTORY
        // =====================================

        if (history.length === 0) {

            const emptyMessage = document.createElement("div");

            emptyMessage.className = "history-record-card";

            emptyMessage.textContent =
                "No migration history found. Migration records will appear here after execution.";

            historyContainer.appendChild(emptyMessage);

            return;

        }


        // =====================================
        // DISPLAY MIGRATION RECORDS
        // =====================================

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


            // Record Header
            const recordHeader = document.createElement("div");

            recordHeader.className = "history-record-header";


            const recordTitle = document.createElement("h3");

            const description =
                record.description || "MIGRATION";

            recordTitle.textContent =
                `#${record.id ?? index + 1} - ${description}`;


            // Status Badge
            const statusBadge = document.createElement("span");

            statusBadge.className =
                `history-status ${isSuccess ? "success" : isFailed ? "failed" : ""}`;

            statusBadge.textContent = status;


            recordHeader.appendChild(recordTitle);
            recordHeader.appendChild(statusBadge);

            card.appendChild(recordHeader);


            // =====================================
            // MIGRATION UUID
            // =====================================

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


            // =====================================
            // MIGRATION DETAILS
            // =====================================

            const details = document.createElement("div");

            details.className = "history-details";


            details.appendChild(
                createHistoryDetail(
                    "Description",
                    description
                )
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


            // =====================================
            // SQL SUMMARY
            // =====================================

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
// INITIAL MIGRATION HISTORY LOAD
// =====================================

loadHistory();