
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');

const BASE_URL = 'http://127.0.0.1:3002';

const backendDir = path.resolve(__dirname, '../backend');

let tempDir;
let server;
let applicationId;
let jobId;

async function request(endpoint, options = {}) {
    return fetch(`${BASE_URL}${endpoint}`, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...options.headers
        }
    });
}

// Start an isolated backend before testing.
before(async () => {
    tempDir = fs.mkdtempSync(
        path.join(os.tmpdir(), 'zjobapp-test-')
    );

    const testDb = path.join(tempDir, 'db.json');

    fs.copyFileSync(
        path.join(backendDir, 'db.json'),
        testDb
    );

    const jsonServerPath = path.join(
        backendDir,
        'node_modules',
        'json-server',
        'lib',
        'cli',
        'bin.js'
    );

    server = spawn(process.execPath, [
    jsonServerPath,
    testDb,
    '--host',
    '127.0.0.1',
    '--port',
    '3002'
], {
    cwd: backendDir,
    stdio: 'inherit'
});

    // Wait until the test API is ready.
    for (let i = 0; i < 50; i++) {
        if (server.exitCode !== null) {
            throw new Error('Test server exited unexpectedly');
        }

        try {
            const response = await request('/jobs', {
                signal: AbortSignal.timeout(1000)
            });

            if (response.ok) {
                return;
            }
        } catch {
            // Server is still starting.
        }

        await new Promise(resolve =>
            setTimeout(resolve, 200)
        );
    }

    throw new Error('Test API failed to start');
});

// Stop the server and remove temporary test data.
after(async () => {
    if (server && server.exitCode === null) {
        await new Promise(resolve => {
            server.once('close', resolve);
            server.kill();
        });
    }

    if (tempDir) {
        fs.rmSync(tempDir, {
            recursive: true,
            force: true
        });
    }
});

// Test 1: Retrieve all jobs.
test('GET /jobs returns available jobs', async () => {
    const response = await request('/jobs');

    assert.equal(response.status, 200);

    const jobs = await response.json();

    assert.ok(Array.isArray(jobs));
    assert.ok(jobs.length > 0);

    jobId = jobs[0].id;
});

// Test 2: Retrieve a specific job.
test('GET /jobs/:id returns a specific job', async () => {
    assert.ok(jobId);

    const response = await request(`/jobs/${jobId}`);

    assert.equal(response.status, 200);

    const job = await response.json();

    assert.equal(job.id, jobId);
    assert.ok(job.title);
    assert.ok(job.company);
});

// Test 3: Retrieve all applications.
test('GET /applications returns applications', async () => {
    const response = await request('/applications');

    assert.equal(response.status, 200);

    const applications = await response.json();

    assert.ok(Array.isArray(applications));
});

// Test 4: Create a new application.
test('POST /applications creates an application', async () => {
    const application = {
        jobId: 'job-1',
        jobTitle: 'QA Test Developer',
        company: 'Test Company',
        dateApplied: '2026-12-19',
        status: 'applied',
        notes: 'Automated API test',
        contactEmail: 'qa@example.com',
        followUpDate: ''
    };

    const response = await request('/applications', {
        method: 'POST',
        body: JSON.stringify(application)
    });

    assert.equal(response.status, 201);

    const created = await response.json();

    assert.ok(created.id);
    assert.equal(created.jobTitle, application.jobTitle);
    assert.equal(created.status, 'applied');

    applicationId = created.id;
});

// Test 5: Retrieve the created application.
test('GET /applications/:id returns the created application', async () => {
    assert.ok(applicationId);

    const response = await request(
        `/applications/${applicationId}`
    );

    assert.equal(response.status, 200);

    const application = await response.json();

    assert.equal(application.id, applicationId);
    assert.equal(application.company, 'Test Company');
});

// Test 6: Update application details.
test('PATCH /applications/:id updates application details', async () => {
    assert.ok(applicationId);

    const response = await request(
        `/applications/${applicationId}`,
        {
            method: 'PATCH',
            body: JSON.stringify({
                notes: 'Updated by automated test'
            })
        }
    );

    assert.equal(response.status, 200);

    const application = await response.json();

    assert.equal(
        application.notes,
        'Updated by automated test'
    );

    assert.equal(application.company, 'Test Company');
});

// Test 7: Update application status.
test('PATCH /applications/:id updates application status', async () => {
    assert.ok(applicationId);

    const response = await request(
        `/applications/${applicationId}`,
        {
            method: 'PATCH',
            body: JSON.stringify({
                status: 'interview'
            })
        }
    );

    assert.equal(response.status, 200);

    const application = await response.json();

    assert.equal(application.status, 'interview');
    assert.equal(
        application.notes,
        'Updated by automated test'
    );
});

// Test 8: Delete the application.
test('DELETE /applications/:id deletes the application', async () => {
    assert.ok(applicationId);

    const response = await request(
        `/applications/${applicationId}`,
        {
            method: 'DELETE'
        }
    );

    assert.equal(response.status, 200);
});

// Test 9: Verify that the application was deleted.
test('GET deleted application returns 404', async () => {
    assert.ok(applicationId);

    const response = await request(
        `/applications/${applicationId}`
    );

    assert.equal(response.status, 404);
});
