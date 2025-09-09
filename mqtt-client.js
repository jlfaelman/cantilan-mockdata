#!/usr/bin/env node

/**
 * MQTT Client Application
 * Connects to an MQTT broker and sends data every 15 minutes
 */

const mqtt = require('mqtt');
const config = require('./config');

class MQTTDataPublisher {
    /**
     * Initialize MQTT client
     * @param {Object} options - MQTT connection options
     */
    constructor(options = {}) {
        this.brokerHost = options.brokerHost || config.MQTT_BROKER_HOST;
        this.brokerPort = options.brokerPort || config.MQTT_BROKER_PORT;
        this.username = options.username || config.MQTT_USERNAME;
        this.password = options.password || config.MQTT_PASSWORD;
        this.clientId = options.clientId || `mqtt_publisher_${Date.now()}`;
        
        // Connection state
        this.connected = false;
        this.publishInterval = config.PUBLISH_INTERVAL_MS;
        this.publishTimer = null;
        
        // MQTT client options
        this.clientOptions = {
            clientId: this.clientId,
            clean: true,
            connectTimeout: config.CONNECTION_TIMEOUT,
            reconnectPeriod: 5000,
            keepalive: config.KEEPALIVE_INTERVAL
        };
        
        // Add authentication if provided
        if (this.username && this.password) {
            this.clientOptions.username = this.username;
            this.clientOptions.password = this.password;
        }
        
        // Create MQTT client
        this.client = null;
    }

    /**
     * Connect to the MQTT broker
     * @returns {Promise<boolean>} True if connection successful, False otherwise
     */
    async connect() {
        return new Promise((resolve) => {
            try {
                const brokerUrl = `mqtt://${this.brokerHost}:${this.brokerPort}`;
                console.log(`Attempting to connect to MQTT broker at ${brokerUrl}`);
                
                this.client = mqtt.connect(brokerUrl, this.clientOptions);
                
                // Set up event handlers
                this.client.on('connect', () => {
                    this.connected = true;
                    console.log(`✅ Connected to MQTT broker at ${this.brokerHost}:${this.brokerPort}`);
                    resolve(true);
                });
                
                this.client.on('disconnect', () => {
                    this.connected = false;
                    console.log('🔌 Disconnected from MQTT broker');
                });
                
                this.client.on('error', (error) => {
                    console.error(`❌ MQTT connection error: ${error.message}`);
                    this.connected = false;
                    resolve(false);
                });
                
                this.client.on('offline', () => {
                    console.log('📴 MQTT client is offline');
                    this.connected = false;
                });
                
                this.client.on('reconnect', () => {
                    console.log('🔄 Reconnecting to MQTT broker...');
                });
                
            } catch (error) {
                console.error(`❌ Error connecting to MQTT broker: ${error.message}`);
                resolve(false);
            }
        });
    }

    /**
     * Disconnect from the MQTT broker
     */
    disconnect() {
        if (this.publishTimer) {
            clearInterval(this.publishTimer);
            this.publishTimer = null;
        }
        
        if (this.client && this.connected) {
            this.client.end();
            console.log('🔌 Disconnected from MQTT broker');
        }
    }

    /**
     * Generate sample water supply sensor data
     * @returns {Object} Sample water supply sensor data
     */
    generateSampleData() {
        // Water supply sensor data with specific value ranges
        const sensorData = [
            { key: 'BoreWellSupplySource', min: 18, max: 180, unit: 'm³/h' },      // 18 – 180 m³/h (5 – 50 L/s)
            { key: 'BoreGravitySource', min: 18, max: 180, unit: 'm³/h' },        // 18 – 180 m³/h (5 – 50 L/s)
            { key: 'ElevatedStorageTank', min: 0, max: 15, unit: 'm' },           // 0 – 15 m (0–100% full)
            { key: 'HQPressureSensor', min: 1.4, max: 5.5, unit: 'bar' },        // 1.4 – 5.5 bar (<1 bar low, >6.9 high)
            { key: 'PressureMonitoringPoint', min: 1.4, max: 5.5, unit: 'bar' }, // 1.4 – 5.5 bar
            { key: 'PressureAtPigHead', min: 1.4, max: 5.5, unit: 'bar' },       // 1.4 – 5.5 bar
            { key: 'PressureAtIronStreet', min: 1.4, max: 5.5, unit: 'bar' },    // 1.4 – 5.5 bar
            { key: 'DistributionPressureSensor', min: 1.4, max: 5.5, unit: 'bar' }, // 1.4 – 5.5 bar
            { key: 'PressureSensorRizalStreet', min: 1.4, max: 5.5, unit: 'bar' }   // 1.4 – 5.5 bar
        ];

        // Generate realistic values within specified ranges
        const generateSensorValue = (sensor) => {
            const value = Math.random() * (sensor.max - sensor.min) + sensor.min;
            return parseFloat(value.toFixed(2));
        };

        // Create sensor data string in the specified format
        const sensorDataString = sensorData
            .map(sensor => `${sensor.key} ${generateSensorValue(sensor)}`)
            .join(' ,');

        // Generate random IP address (simulating different connections)
        const generateIPAddress = () => {
            const octets = Array.from({ length: 4 }, () => Math.floor(Math.random() * 256));
            return `::ffff:${octets.join('.')}`;
        };

        // Generate random port
        const generatePort = () => {
            return Math.floor(Math.random() * 10000) + 30000; // 30000-39999
        };

        return {
            topic: 'thepalms-topic',
            ipAddress: generateIPAddress(),
            port: generatePort(),
            data: sensorDataString,
            timestamp: new Date().toISOString().replace('T', ' ').replace('Z', '+00:00')
        };
    }

    /**
     * Publish data to the specified MQTT topic
     * @param {string} topic - MQTT topic to publish to
     * @param {string} dataString - Data string to publish
     * @returns {Promise<boolean>} True if publish successful, False otherwise
     */
    async publishData(topic, dataString) {
        if (!this.connected) {
            console.error('❌ Not connected to MQTT broker');
            return false;
        }

        try {
            return new Promise((resolve) => {
                this.client.publish(topic, dataString, { qos: 1 }, (error) => {
                    if (error) {
                        console.error(`❌ Failed to publish data: ${error.message}`);
                        resolve(false);
                    } else {
                        console.log(`✅ Data published to topic '${topic}'`);
                        console.log(`📊 Published data: ${dataString}`);
                        resolve(true);
                    }
                });
            });
            
        } catch (error) {
            console.error(`❌ Error publishing data: ${error.message}`);
            return false;
        }
    }

    /**
     * Start the main publishing loop that sends data every 15 minutes
     * @param {string} topic - MQTT topic to publish data to
     */
    startPublishingLoop(topic) {
        if (!this.connected) {
            console.error('❌ Not connected to MQTT broker. Cannot start publishing loop.');
            return;
        }

        console.log(`🚀 Starting publishing loop. Data will be sent every ${config.PUBLISH_INTERVAL_MINUTES} minutes to topic '${topic}'`);
        
        // Publish initial data immediately
        const initialData = this.generateSampleData();
        this.publishData(topic, initialData.data);
        
        // Set up interval for subsequent publishes
        this.publishTimer = setInterval(async () => {
            if (this.connected) {
                const data = this.generateSampleData();
                const success = await this.publishData(topic, data.data);
                
                if (success) {
                    console.log('✅ Data published successfully');
                } else {
                    console.error('❌ Failed to publish data');
                }
            } else {
                console.warn('⚠️ Not connected to broker, skipping publish');
            }
        }, this.publishInterval);
    }

    /**
     * Stop the publishing loop
     */
    stopPublishingLoop() {
        if (this.publishTimer) {
            clearInterval(this.publishTimer);
            this.publishTimer = null;
            console.log('⏹️ Publishing loop stopped');
        }
    }
}

/**
 * Main function to run the MQTT client
 */
async function main() {
    console.log('🚀 Starting MQTT Data Publisher');
    console.log('================================');
    
    // Validate configuration
    if (!config.validate()) {
        console.error('❌ Invalid configuration. Please check your settings.');
        process.exit(1);
    }
    
    config.printConfig();
    console.log();
    
    // Create and configure MQTT client
    const publisher = new MQTTDataPublisher();
    
    // Handle graceful shutdown
    process.on('SIGINT', () => {
        console.log('\n🛑 Received SIGINT, shutting down gracefully...');
        publisher.stopPublishingLoop();
        publisher.disconnect();
        process.exit(0);
    });
    
    process.on('SIGTERM', () => {
        console.log('\n🛑 Received SIGTERM, shutting down gracefully...');
        publisher.stopPublishingLoop();
        publisher.disconnect();
        process.exit(0);
    });
    
    try {
        // Connect to broker
        const connected = await publisher.connect();
        
        if (connected) {
            // Start publishing loop
            publisher.startPublishingLoop(config.MQTT_TOPIC);
            
            // Keep the process running
            console.log('📡 MQTT client is running. Press Ctrl+C to stop.');
            
        } else {
            console.error('❌ Failed to connect to MQTT broker. Exiting.');
            process.exit(1);
        }
        
    } catch (error) {
        console.error(`❌ Unexpected error: ${error.message}`);
        publisher.disconnect();
        process.exit(1);
    }
}

// Run the application
if (require.main === module) {
    main().catch((error) => {
        console.error(`❌ Fatal error: ${error.message}`);
        process.exit(1);
    });
}

module.exports = MQTTDataPublisher;
