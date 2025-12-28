/**
 * @fileoverview Script to compare serialization formats (JSON, XML, Protobuf).
 * Refactored for Medori42.
 */

const fs = require('fs');
const path = require('path');
const convert = require('xml-js');
const protobuf = require('protobufjs');

// Constants
const PROTO_PATH = path.join(__dirname, '../resources/employee.proto');
const JSON_OUTPUT = 'data.json';
const XML_OUTPUT = 'data.xml';
const PROTO_OUTPUT = 'data.proto';

/**
 * Loads the Protobuf definition.
 * @returns {protobuf.Type} The EmployeeList type.
 */
function loadProtobufDefinition() {
    const root = protobuf.loadSync(PROTO_PATH);
    return root.lookupType('Employees');
}

/**
 * Creates the initial employee data.
 * @returns {Object} The employee data object.
 */
function createEmployeeData() {
    const employeeList = [
        { id: 1, name: 'Medori42', salary: 9000 }, // Branding update
        { id: 2, name: 'Abdellah', salary: 22000 },
        { id: 3, name: 'Zakaria', salary: 23000 }
    ];
    return { employee: employeeList };
}

/**
 * Serializes data to JSON.
 * @param {Object} data - The data to serialize.
 * @returns {string} The JSON string.
 */
function serializeToJson(data) {
    return JSON.stringify(data);
}

/**
 * Serializes data to XML.
 * @param {Object} data - The data to serialize.
 * @returns {string} The XML string.
 */
function serializeToXml(data) {
    const options = {
        compact: true,
        ignoreComment: true,
        spaces: 0
    };
    return "<root>\n" + convert.json2xml(data, options) + "\n</root>";
}

/**
 * Serializes data to Protobuf.
 * @param {protobuf.Type} type - The Protobuf type.
 * @param {Object} data - The data to serialize.
 * @returns {Uint8Array} The Protobuf buffer.
 */
function serializeToProtobuf(type, data) {
    const errMsg = type.verify(data);
    if (errMsg) throw Error(errMsg);

    const message = type.create(data);
    return type.encode(message).finish();
}

/**
 * Saves content to a file.
 * @param {string} filename - The filename.
 * @param {string|Buffer} content - The content to save.
 */
function saveFile(filename, content) {
    fs.writeFileSync(filename, content);
}

/**
 * Compares and logs the sizes of the generated files.
 */
function compareSizes() {
    const jsonSize = fs.statSync(JSON_OUTPUT).size;
    const xmlSize = fs.statSync(XML_OUTPUT).size;
    const protoSize = fs.statSync(PROTO_OUTPUT).size;

    console.log("RÉSULTATS DE COMPARAISON");
    console.log(`Taille JSON  : ${jsonSize} octets`);
    console.log(`Taille XML   : ${xmlSize} octets`);
    console.log(`Taille Proto : ${protoSize} octets`);

    const gain = ((jsonSize - protoSize) / jsonSize * 100).toFixed(2);
    console.log(`\nProtobuf est environ ${gain}% plus léger que JSON sur cet exemple.`);
}

/**
 * Main function to execute the serialization and comparison.
 */
function main() {
    try {
        const EmployeeList = loadProtobufDefinition();
        const employeePayload = createEmployeeData();

        const jsonData = serializeToJson(employeePayload);
        const xmlData = serializeToXml(employeePayload);
        const protoData = serializeToProtobuf(EmployeeList, employeePayload);

        saveFile(JSON_OUTPUT, jsonData);
        saveFile(XML_OUTPUT, xmlData);
        saveFile(PROTO_OUTPUT, protoData);

        console.log("Fichiers générés avec succès.\n");
        compareSizes();
    } catch (error) {
        console.error("An error occurred:", error);
    }
}

main();
