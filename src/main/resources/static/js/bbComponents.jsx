// React + P5 collaborative drawing app
const { useState, useEffect, useRef } = React;

// Retorna la url del servicio. Se adapta a wss/ws según host
function BBServiceURL() {
  const host = window.location.host;
  let url = 'wss://' + host + '/bbService';
  if (host.startsWith('localhost') || host.startsWith('127.0.0.1')) {
    url = 'ws://' + host + '/bbService';
  }
  console.log('Calculated BBService URL:', url);
  return url;
}

class WSBBChannel {
  constructor(URL, callback) {
    this.URL = URL;
    this.wsocket = new WebSocket(URL);
    this.wsocket.onopen = (evt) => this.onOpen(evt);
    this.wsocket.onmessage = (evt) => this.onMessage(evt);
    this.wsocket.onerror = (evt) => this.onError(evt);
    this.receivef = callback;
  }
  onOpen(evt) {
    console.log('WebSocket opened', evt);
  }
  onMessage(evt) {
    // ignore first handshake message
    if (evt.data !== 'Connection established.') {
      this.receivef(evt.data);
    }
  }
  onError(evt) {
    console.error('WebSocket error', evt);
  }
  send(x, y) {
    const msg = JSON.stringify({ x: x, y: y });
    try {
      this.wsocket.send(msg);
    } catch (e) {
      console.error('Send error', e);
    }
  }
  close() {
    try {
      this.wsocket.close();
    } catch (e) {
      // ignore
    }
  }
}

function BBCanvas() {
  const [svrStatus, setSvrStatus] = useState({ loadingState: 'Loading Canvas...' });
  const communicationWS = useRef(null);
  const myp5 = useRef(null);

  function drawPoint(x, y) {
    if (myp5.current) {
      myp5.current.fill(0, 0, 0);
      myp5.current.noStroke();
      myp5.current.ellipse(x, y, 20, 20);
    }
  }

  const sketch = function (p) {
    p.setup = function () {
      p.createCanvas(700, 410);
      p.background(255);
    };

    p.draw = function () {
      // drawing happens in mouseDragged/mousePressed handlers
    };

    p.mouseDragged = function () {
      p.fill(0, 0, 0);
      p.noStroke();
      p.ellipse(p.mouseX, p.mouseY, 20, 20);
      // send to server
      if (communicationWS.current) {
        communicationWS.current.send(p.mouseX, p.mouseY);
      }
    };
  };

  useEffect(() => {
    // mount p5
    myp5.current = new p5(sketch, 'container');
    setSvrStatus({ loadingState: 'Canvas Loaded' });

    // open WS
    communicationWS.current = new WSBBChannel(BBServiceURL(), (msg) => {
      try {
        const obj = JSON.parse(msg);
        drawPoint(obj.x, obj.y);
      } catch (e) {
        console.error('Invalid msg', msg);
      }
    });

    return () => {
      console.log('Closing connection and removing canvas');
      if (communicationWS.current) communicationWS.current.close();
      // remove canvas created by p5
      try {
        const cnv = document.querySelector('#container canvas');
        if (cnv && cnv.parentNode) cnv.parentNode.removeChild(cnv);
      } catch (e) {
        // ignore
      }
    };
  }, []);

  return (
    <div>
      <h4>Drawing status: {svrStatus.loadingState}</h4>
      <div id="container"></div>
    </div>
  );
}

function Editor({ name }) {
  return (
    <div>
      <h1>Hola, {name}</h1>
      <hr />
      <div id="toolstatus"></div>
      <hr />
      <div id="container">
        <BBCanvas />
      </div>
      <hr />
      <div id="info"></div>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<Editor name="Daniel" />);
