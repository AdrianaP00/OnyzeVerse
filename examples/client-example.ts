/**
 * Example script to use the OnyzeVerse API from Node.js
 *
 * Usage:
 * npm install axios
 * npx ts-node examples/client-example.ts
 */

import axios from 'axios';

const API_URL = 'http://localhost:3000';
const CANDIDATE_ID = 'demo';

/**
 * Example 1: Health check
 */
async function exampleHealthCheck() {
  console.log('\n📋 Example 1: Health Check');
  console.log('='.repeat(50));

  try {
    const response = await axios.get(`${API_URL}/health`);
    console.log('Status:', response.data);
  } catch (error) {
    console.error('Error:', error instanceof Error ? error.message : error);
  }
}

/**
 * Example 2: Build from goal map
 */
async function exampleBuildUniverse() {
  console.log('\n\uD83C\uDF0C Example 2: Build OnyzeVerse');
  console.log('='.repeat(50));

  try {
    const response = await axios.post(
      `${API_URL}/api/build?candidateId=${CANDIDATE_ID}`
    );
    console.log('Build Result:', JSON.stringify(response.data, null, 2));
  } catch (error) {
    console.error(
      'Error:',
      axios.isAxiosError(error)
        ? error.response?.data || error.message
        : error instanceof Error
          ? error.message
          : error
    );
  }
}

/**
 * Example 3: Create POLYanet
 */
async function exampleCreatePolyanet() {
  console.log('\n🪐 Example 3: Create POLYanet');
  console.log('='.repeat(50));

  try {
    const response = await axios.post(`${API_URL}/api/polyanets`, {
      candidateId: CANDIDATE_ID,
      row: 0,
      column: 0,
    });
    console.log('Response:', response.data);
  } catch (error) {
    console.error(
      'Error:',
      axios.isAxiosError(error)
        ? error.response?.data || error.message
        : error instanceof Error
          ? error.message
          : error
    );
  }
}

/**
 * Example 4: Create SOLoon
 */
async function exampleCreateSoloon() {
  console.log('\n🌕 Example 4: Create SOLoon');
  console.log('='.repeat(50));

  try {
    const response = await axios.post(`${API_URL}/api/soloons`, {
      candidateId: CANDIDATE_ID,
      row: 0,
      column: 1,
      color: 'blue',
    });
    console.log('Response:', response.data);
  } catch (error) {
    console.error(
      'Error:',
      axios.isAxiosError(error)
        ? error.response?.data || error.message
        : error instanceof Error
          ? error.message
          : error
    );
  }
}

/**
 * Example 5: Create comETH
 */
async function exampleCreateCometh() {
  console.log('\n☄️  Example 5: Create comETH');
  console.log('='.repeat(50));

  try {
    const response = await axios.post(`${API_URL}/api/comeths`, {
      candidateId: CANDIDATE_ID,
      row: 1,
      column: 0,
      direction: 'up',
    });
    console.log('Response:', response.data);
  } catch (error) {
    console.error(
      'Error:',
      axios.isAxiosError(error)
        ? error.response?.data || error.message
        : error instanceof Error
          ? error.message
          : error
    );
  }
}

/**
 * Example 6: Delete object (using query params)
 */
async function exampleDeleteObject() {
  console.log('\n\uD83D\uDDD1\uFE0F  Example 6: Delete Object');
  console.log('='.repeat(50));

  try {
    const response = await axios.delete(
      `${API_URL}/api/polyanets?candidateId=${CANDIDATE_ID}&row=0&column=0`
    );
    console.log('Response:', response.data);
  } catch (error) {
    console.error(
      'Error:',
      axios.isAxiosError(error)
        ? error.response?.data || error.message
        : error instanceof Error
          ? error.message
          : error
    );
  }
}

/**
 * Run all examples.
 */
async function runAllExamples() {
  console.log('\n\n🚀 OnyzeVerse API Examples');
  console.log('='.repeat(50));

  await exampleHealthCheck();
  await exampleCreatePolyanet();
  await exampleCreateSoloon();
  await exampleCreateCometh();
  await exampleDeleteObject();
  await exampleBuildUniverse();

  console.log('\n✅ All examples completed!');
}

// Run examples
runAllExamples().catch(console.error);
