# Test Specifications

## Unit Tests (Vitest + React Testing Library)

### LegacySchemaInput.test.tsx
- [ ] renders without crash
- [ ] renders a textarea for pasting JSON or CSV data
- [ ] shows a file upload button that accepts .json and .csv files
- [ ] displays a validation error when input is malformed JSON and CSV
- [ ] calls onSchemaParsed callback with parsed field list when valid JSON array is pasted
- [ ] calls onSchemaParsed callback with parsed field list when valid CSV is pasted
- [ ] auto-fills sample legacy data when "Load Sample" button is clicked

### FieldMapper.test.tsx
- [ ] renders without crash
- [ ] displays each legacy field name from parsed schema
- [ ] shows editable target field name input next to each legacy field
- [ ] shows type selector dropdown (string, number, boolean, date) for each field
- [ ] shows default value input for each field
- [ ] auto-generates snake_case normalized names from legacy field names (e.g. "CUST_NM" → "cust_nm")
- [ ] highlights unmapped fields (empty target name) in red
- [ ] calls onMappingsChange callback whenever any mapping field changes

### ApiPreview.test.tsx
- [ ] renders without crash
- [ ] displays generated REST endpoint URL (e.g. /api/v1/customers)
- [ ] displays endpoint resource name input (editable, derived from data)
- [ ] shows JSON response preview with normalized field names
- [ ] shows HTTP method badge (GET)
- [ ] updates response preview when field mappings change

### SandboxTester.test.tsx
- [ ] renders without crash
- [ ] displays a "Send Request" button
- [ ] on click, executes a simulated GET request against the normalized data
- [ ] displays HTTP 200 status code on successful request
- [ ] displays response body as formatted JSON with mapped field names
- [ ] displays response time in milliseconds
- [ ] shows error state if no data is loaded

### useApiGenerator.test.ts (hook test)
- [ ] returns empty state on initial load when no localStorage data exists
- [ ] generates normalized dataset from legacy data + field mappings
- [ ] applies type casting (string → number, string → date) correctly
- [ ] applies default values for missing fields
- [ ] persists configuration to localStorage on changes
- [ ] restores configuration from localStorage on hook initialization

## User Journey Tests

### Primary Workflow
1. App loads → hero shows legacy data input panel with sample data available
2. User clicks "Load Sample" → legacy JSON data populates input, fields are parsed and displayed in mapper
3. User edits target field names to normalized snake_case → API preview updates in real-time
4. User clicks "Send Request" in sandbox → sees HTTP 200 with normalized JSON response
5. User reloads page → full configuration (source data, mappings, resource name) is restored from localStorage

### Edge Case Workflow
1. User pastes invalid JSON → validation error appears, mapper does not update
2. User clears all mappings → API preview shows empty schema, sandbox shows error state
3. User changes type of a field from string to number → response preview shows casted numeric values

## Acceptance Criteria Checklist
(Reviewer verifies these against PRD.md features)
- [ ] AC: Given a pasted JSON array with 3+ inconsistent field names (e.g., CUST_NM, acct_num, CreatedDt), user can map all fields to normalized names (e.g., customer_name, account_number, created_at), generate a REST endpoint, and execute a GET request in the sandbox that returns properly normalized JSON within 10 seconds of pasting the data.
- [ ] AC: After mapping fields and generating an API, a full page reload restores the complete configuration including mappings, and the sandbox still returns correct normalized responses.
