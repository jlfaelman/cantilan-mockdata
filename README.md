# MQTT Data Publisher

A Node.js application that connects to an MQTT broker and publishes water supply system sensor data every 15 minutes (configurable).

## Features

- **MQTT Client**: Connects to any MQTT broker with optional authentication
- **Automatic Data Publishing**: Sends data at configurable intervals (default: 15 minutes)
- **Water Supply Sensor Data**: Generates realistic pressure readings for water supply system components
- **Robust Error Handling**: Comprehensive logging and error recovery
- **Configuration Management**: Environment-based configuration with validation
- **Graceful Shutdown**: Handles interruptions and cleanup properly
- **Modern JavaScript**: Uses ES6+ features and async/await

## Prerequisites

- **Node.js**: Version 14.0.0 or higher
- **npm**: Node package manager (comes with Node.js)

## Installation

1. **Clone or download the project files**

2. **Install Node.js dependencies**:
   ```bash
   npm install
   ```

## Configuration

### Environment Variables

Create a `.env` file in the project directory (copy from `env-example.txt`):

```bash
# MQTT Broker Configuration
MQTT_BROKER_HOST=localhost
MQTT_BROKER_PORT=1883
MQTT_USERNAME=
MQTT_PASSWORD=
MQTT_TOPIC=sensors/data

# Optional: Customize publish interval (in minutes)
PUBLISH_INTERVAL_MINUTES=15

# Optional: Logging configuration
LOG_LEVEL=info
LOG_FILE=mqtt-client.log
```

### Configuration Options

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `MQTT_BROKER_HOST` | MQTT broker hostname or IP | `localhost` | Yes |
| `MQTT_BROKER_PORT` | MQTT broker port | `1883` | No |
| `MQTT_USERNAME` | MQTT username for authentication | - | No |
| `MQTT_PASSWORD` | MQTT password for authentication | - | No |
| `MQTT_TOPIC` | MQTT topic to publish data to | `sensors/data` | Yes |
| `PUBLISH_INTERVAL_MINUTES` | Interval between data publishes (minutes) | `15` | No |
| `LOG_LEVEL` | Logging level (debug, info, warn, error) | `info` | No |
| `LOG_FILE` | Log file path | `mqtt-client.log` | No |

## Usage

### Basic Usage

1. **Configure your MQTT broker settings** in the `.env` file

2. **Run the application**:
   ```bash
   npm start
   ```
   
   Or directly with Node.js:
   ```bash
   node mqtt-client.js
   ```

### Sensor Value Ranges

The application generates realistic values within these specified ranges:

| Sensor | Range | Unit | Notes |
|--------|-------|------|-------|
| BoreWellSupplySource | 18 – 180 | m³/h | Flow rate (5 – 50 L/s) |
| BoreGravitySource | 18 – 180 | m³/h | Flow rate (5 – 50 L/s) |
| ElevatedStorageTank | 0 – 15 | m | Water level (0–100% full) |
| HQPressureSensor | 1.4 – 5.5 | bar | Pressure (<1 bar low, >6.9 high) |
| PressureMonitoringPoint | 1.4 – 5.5 | bar | Pressure |
| PressureAtPigHead | 1.4 – 5.5 | bar | Pressure |
| PressureAtIronStreet | 1.4 – 5.5 | bar | Pressure |
| DistributionPressureSensor | 1.4 – 5.5 | bar | Pressure |
| PressureSensorRizalStreet | 1.4 – 5.5 | bar | Pressure |

### Example Output

The application will publish only the sensor data string to the MQTT broker:

```
BoreWellSupplySource 95.25 ,BoreGravitySource 142.67 ,ElevatedStorageTank 8.45 ,HQPressureSensor 3.75 ,PressureMonitoringPoint 4.12 ,PressureAtPigHead 2.89 ,PressureAtIronStreet 5.23 ,DistributionPressureSensor 3.45 ,PressureSensorRizalStreet 4.67
```

**Note**: Only the data string is sent to the MQTT broker, not the full JSON object with metadata.

### Stopping the Application

- Press `Ctrl+C` to gracefully stop the application
- The application will disconnect from the MQTT broker and clean up resources

## MQTT Broker Setup

### Using a Local MQTT Broker (Mosquitto)

1. **Install Mosquitto**:
   ```bash
   # Ubuntu/Debian
   sudo apt-get install mosquitto mosquitto-clients
   
   # macOS (with Homebrew)
   brew install mosquitto
   
   # Windows
   # Download from https://mosquitto.org/download/
   ```

2. **Start Mosquitto**:
   ```bash
   # Linux/macOS
   mosquitto -v
   
   # Windows
   mosquitto.exe -v
   ```

3. **Test the broker**:
   ```bash
   # Subscribe to messages
   mosquitto_sub -h localhost -t "sensors/data"
   
   # In another terminal, run the application
   npm start
   ```

### Using Cloud MQTT Brokers

Popular cloud MQTT services:
- **Eclipse Mosquitto** (free): `test.mosquitto.org`
- **HiveMQ** (free tier): `broker.hivemq.com`
- **AWS IoT Core**
- **Azure IoT Hub**
- **Google Cloud IoT Core**

Example configuration for a public broker:
```bash
MQTT_BROKER_HOST=test.mosquitto.org
MQTT_BROKER_PORT=1883
MQTT_TOPIC=myproject/sensors/data
```

## Logging

The application creates detailed logs in:
- **Console output**: Real-time status and error messages with emojis for better readability
- **Log file**: `mqtt-client.log` (configurable via `LOG_FILE`)

Log levels available:
- `debug`: Detailed debugging information
- `info`: General information (default)
- `warn`: Warning messages
- `error`: Error messages only

## Troubleshooting

### Common Issues

1. **Connection Refused**:
   - Verify MQTT broker is running
   - Check host and port configuration
   - Ensure firewall allows the connection

2. **Authentication Failed**:
   - Verify username/password if broker requires authentication
   - Check broker configuration for user permissions

3. **No Messages Published**:
   - Check topic name and permissions
   - Verify broker allows publishing to the topic
   - Check log file for error messages

### Testing MQTT Connection

You can use the included test script:

```bash
npm test
```

Or use the Mosquitto client tools:

```bash
# Subscribe to messages
mosquitto_sub -h localhost -t "sensors/data" -v

# Publish a test message
mosquitto_pub -h localhost -t "test/topic" -m "Hello MQTT"
```

## Customization

### Modifying Data Format

Edit the `generateSampleData()` method in `mqtt-client.js` to customize the data structure:

```javascript
generateSampleData() {
    const sensorData = [
        { key: 'YourCustomSensor1', min: 0, max: 100, unit: 'unit' },
        { key: 'YourCustomSensor2', min: 10, max: 50, unit: 'unit' },
        // Add your custom sensor data here (no spaces or special characters in keys)
    ];

    const generateSensorValue = (sensor) => {
        const value = Math.random() * (sensor.max - sensor.min) + sensor.min;
        return parseFloat(value.toFixed(2));
    };

    const sensorDataString = sensorData
        .map(sensor => `${sensor.key} ${generateSensorValue(sensor)}`)
        .join(' ,');

    return {
        topic: 'your-custom-topic',
        ipAddress: '::ffff:192.168.1.100',
        port: 39300,
        data: sensorDataString,
        timestamp: new Date().toISOString().replace('T', ' ').replace('Z', '+00:00')
    };
}
```

**Note**: Only the `data` string from this object is sent to the MQTT broker.

### Changing Publish Interval

Set the `PUBLISH_INTERVAL_MINUTES` environment variable:

```bash
# Publish every 5 minutes
PUBLISH_INTERVAL_MINUTES=5

# Publish every hour
PUBLISH_INTERVAL_MINUTES=60
```

## Dependencies

- `mqtt`: MQTT client library for Node.js
- `dotenv`: Environment variable management

## Development

### Available Scripts

- `npm start`: Run the MQTT client application
- `npm test`: Test MQTT broker connection
- `npm run dev`: Run with nodemon for development (auto-restart on file changes)

### Development Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Install development dependencies (optional):
   ```bash
   npm install --save-dev nodemon
   ```

3. Run in development mode:
   ```bash
   npm run dev
   ```

## License

This project is open source and available under the MIT License.

## Contributing

Feel free to submit issues, feature requests, or pull requests to improve this application.

