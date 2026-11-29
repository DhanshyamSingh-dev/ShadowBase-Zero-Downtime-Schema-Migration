
package com.shadowbase.shadowbase.schema;

public class MigrationSimulationRequest {

    private TargetSchemaDTO targetSchema;
    private boolean approved;

    public TargetSchemaDTO getTargetSchema() {
        return targetSchema;
    }

    public void setTargetSchema(TargetSchemaDTO targetSchema) {
        this.targetSchema = targetSchema;
    }

    public boolean isApproved() {
        return approved;
    }

    public void setApproved(boolean approved) {
        this.approved = approved;
    }
}
