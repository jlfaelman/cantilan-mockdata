/**
 * Configuration module for MQTT Client Application
 */

require('dotenv').config();

class Config {
    constructor() {
        // MQTT Broker settings
        this.MQTT_BROKER_HOST = process.env.MQTT_BROKER_HOST || 'localhost';
        this.MQTT_BROKER_PORT = parseInt(process.env.MQTT_BROKER_PORT) || 1883;
        this.MQTT_USERNAME = process.env.MQTT_USERNAME || null;
        this.MQTT_PASSWORD = process.env.MQTT_PASSWORD || null;
        this.MQTT_TOPIC = process.env.MQTT_TOPIC || 'thepalms-topic';
        
        // Publishing settings
        this.PUBLISH_INTERVAL_MINUTES = parseInt(process.env.PUBLISH_INTERVAL_MINUTES) || 15;
        this.PUBLISH_INTERVAL_MS = this.PUBLISH_INTERVAL_MINUTES * 60 * 1000;
        
        // Connection settings
        this.CONNECTION_TIMEOUT = 10000; // 10 seconds
        this.KEEPALIVE_INTERVAL = 60; // 60 seconds
        
        // Logging settings
        this.LOG_LEVEL = process.env.LOG_LEVEL || 'info';
        this.LOG_FILE = process.env.LOG_FILE || 'mqtt-client.log';
    }

    /**
     * Validate configuration settings
     * @returns {boolean} True if configuration is valid, False otherwise
     */
    validate() {
        const errors = [];
        
        if (!this.MQTT_BROKER_HOST) {
            errors.push('MQTT_BROKER_HOST is required');
        }
        
        if (this.MQTT_BROKER_PORT < 1 || this.MQTT_BROKER_PORT > 65535) {
            errors.push('MQTT_BROKER_PORT must be between 1 and 65535');
        }
        
        if (!this.MQTT_TOPIC) {
            errors.push('MQTT_TOPIC is required');
        }
        
        if (this.PUBLISH_INTERVAL_MINUTES <= 0) {
            errors.push('PUBLISH_INTERVAL_MINUTES must be greater than 0');
        }
        
        if (errors.length > 0) {
            console.error('Configuration errors:');
            errors.forEach(error => console.error(`  - ${error}`));
            return false;
        }
        
        return true;
    }

    /**
     * Print current configuration (without sensitive data)
     */
    printConfig() {
        console.log('Current Configuration:');
        console.log(`  Broker Host: ${this.MQTT_BROKER_HOST}`);
        console.log(`  Broker Port: ${this.MQTT_BROKER_PORT}`);
        console.log(`  Username: ${this.MQTT_USERNAME ? '***' : 'None'}`);
        console.log(`  Password: ${this.MQTT_PASSWORD ? '***' : 'None'}`);
        console.log(`  Topic: ${this.MQTT_TOPIC}`);
        console.log(`  Publish Interval: ${this.PUBLISH_INTERVAL_MINUTES} minutes`);
        console.log(`  Log Level: ${this.LOG_LEVEL}`);
        console.log(`  Log File: ${this.LOG_FILE}`);
    }
}

module.exports = new Config();
