importScripts('https://cdnjs.cloudflare.com/ajax/libs/mqtt/4.3.7/mqtt.min.js');

let properties;
let client;

onmessage = function(e) {
    const { action,topic, data } = e.data;    
    if (action === 'properties') {
        properties = data;
        connectToBroker();
    } else if (client && action === 'subscribe') {
        client.subscribe(topic);
    } else if (client && action === 'publish') {
        const startTime = Date.now()
        client.publish(topic, JSON.stringify(data),{qos:2},(error)=>{
            if(error){
                console.error(`publish error`,error)
            }else{
                const endTime = Date.now()
                const publishTime = (endTime - startTime) / 1000
            }
        });
    } else if (client && action === 'unsubscribe') {
        client.unsubscribe(topic);
    } else if (client && action === 'disconnect'){
        client.end()
    } else if(client && action === 'checkconnect'){
        const connect = client.connected
        this.postMessage({action:'checkconnect',data:connect})
        
    }
};

function connectToBroker() {
    if (!properties) {
        alert('Properties not initialized.');
        return;
    }

    const { brokerHost, brokerPort } = properties;
    client = mqtt.connect(`${brokerHost}:${brokerPort}`,{keepalive:10000});

    client.on('connect', () => {
        console.log('Connected to MQTT broker');
        postMessage({ action: 'connect', data: 'Connected to MQTT broker' });
    });

    client.on('message', function (topic, message) {        
        const _topic = topic.split('_')[0]
        const action = (_topic === 'callback') ? 'callback' :'event'
        postMessage({ action, topic:_topic, data: message.toString() });
    });

    client.on('error', (error) => {
        console.error('MQTT error:', error);
        postMessage({ action: 'error', data: error });
    });

    client.on('disconnect', () => {
        console.log('Disconnected from MQTT broker');
        postMessage({ action: 'disconnect', data: 'Disconnected from MQTT broker' });
    });

    client.on('reconnect',() =>{
        postMessage({action:'reconnect'})
    })
}
