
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

    if (isNaN(date.getTime())) {
        return String(dateValue);
    }

    return date.toLocaleString();

}


// Create a history information row
function createHistoryInfo(label, value) {

    const row = document.createElement("p");

    const strong = document.createElement("strong");
    strong.textContent = `${label}: `;

    const span = document.createElement("span");
    span.textContent =
        value === null || value === undefined || value === ""
            ? "Not available"
            : String(value);

    row.appendChild(strong);
    row.appendChild(span);

    return row;

}


// Load migration history from backend
async function loadHistory() {

    const historyContainer =
        document.getElementById("historyContainer");

    if (!historyContainer) {
        return;
    }

    historyContainer.replaceChildren();

    const heading = document.createElement("p");
    heading.textContent = "Loading migration history...";

    historyContainer.appendChild(heading);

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

        // Update dashboard migration count
        const migrationCount =
            document.getElementById("migrationCount");

        if (migrationCount) {
            migrationCount.textContent = history.length;
        }

        historyContainer.replaceChildren();

        // History heading and refresh button
        const toolbar = document.createElement("div");
        toolbar.className = "schema-header";

        const title = document.createElement("h2");
        title.textContent = `Total Records: ${history.length}`;

        const refreshHistoryButton = document.createElement("button");
        refreshHistoryButton.type = "button";
        refreshHistoryButton.textContent = "Refresh History";

        refreshHistoryButton.addEventListener("click", loadHistory);

        toolbar.appendChild(title);
        toolbar.appendChild(refreshHistoryButton);

        historyContainer.appendChild(toolbar);

        // Empty history message
        if (history.length === 0) {

            const emptyMessage = document.createElement("div");
            emptyMessage.className = "schema-card";
            emptyMessage.textContent =
                "No migration history found. Migration records will appear here after execution or rollback.";

            historyContainer.appendChild(emptyMessage);

            return;
        }

        // Display each history record
        history.forEach((record, index) => {

            const card = document.createElement("div");
            card.className = "schema-card";

            const recordTitle = document.createElement("h3");

            const migrationType =
                record.migration_type || record.migrationType || "MIGRATION";

            const status =
                record.status || "UNKNOWN";

            recordTitle.textContent =
                `#${record.id || index + 1} - ${migrationType}`;

            card.appendChild(recordTitle);

            // Status
            const statusElement = createHistoryInfo(
                "Status",
                status
            );

            const statusText = statusElement.querySelector("span");

            if (status.toUpperCase() === "SUCCESS") {
                statusText.style.color = "#16a34a";
                statusText.style.fontWeight = "bold";
            } else {
                statusText.style.color = "#dc2626";
                statusText.style.fontWeight = "bold";
            }

            card.appendChild(statusElement);

            // Date and time
            card.appendChild(
                createHistoryInfo(
                    "Start Time",
                    formatHistoryDate(
                        record.start_time || record.startTime
                    )
                )
            );

            card.appendChild(
                createHistoryInfo(
                    "End Time",
                    formatHistoryDate(
                        record.end_time || record.endTime
                    )
                )
            );

            card.appendChild(
                createHistoryInfo(
                    "Created At",
                    formatHistoryDate(
                        record.created_at || record.createdAt
                    )
                )
            );

            // Schema verification
            const verified =
                record.schema_verified !== undefined
                    ? record.schema_verified
                    : record.schemaVerified;

            card.appendChild(
                createHistoryInfo(
                    "Schema Verified",
                    verified === true ? "YES" :
                    verified === false ? "NO" : "Not available"
                )
            );

            // Error message
            const errorMessage =
                record.error_message || record.errorMessage;

            if (errorMessage) {

                const errorElement = createHistoryInfo(
                    "Error",
                    errorMessage
                );

                errorElement.style.color = "#dc2626";

                card.appendChild(errorElement);
            }

            // Verification message
            const verificationMessage =
                record.verification_message ||
                record.verificationMessage;

            if (verificationMessage) {

                card.appendChild(
                    createHistoryInfo(
                        "Verification",
                        verificationMessage
                    )
                );
            }

            // Executed SQL statements
            const executedStatements =
                record.executed_statements ||
                record.executedStatements;

            const sqlHeading = document.createElement("h4");
            sqlHeading.textContent = "Executed SQL Statements";

            card.appendChild(sqlHeading);

            const sqlBlock = document.createElement("pre");

            sqlBlock.style.whiteSpace = "pre-wrap";
            sqlBlock.style.overflowWrap = "anywhere";
            sqlBlock.style.padding = "12px";
            sqlBlock.style.borderRadius = "6px";
            sqlBlock.style.background = "#f1f5f9";

            sqlBlock.textContent =
                executedStatements || "No SQL statements recorded.";

            card.appendChild(sqlBlock);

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
// INITIAL MIGRATION HISTORY COUNT
// =====================================

loadHistory();
