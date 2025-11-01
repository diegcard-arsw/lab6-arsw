# Interactive Blackboard - Lab

Proyecto de ejemplo: tablero colaborativo en tiempo real usando Spring Boot (WebSocket) y React + p5.js en el cliente.

Estructura principal:

- `pom.xml` - configuración Maven y dependencias.
- `src/main/java/...` - clases Java (arranque, controlador, endpoint websocket, configurador).
- `src/main/resources/static/index.html` - página principal que carga React y p5.js.
- `src/main/resources/static/js/bbComponents.jsx` - componentes React y lógica de WebSocket.

Cómo compilar y ejecutar (Windows):

1. Compilar y copiar dependencias:

```powershell
mvn clean package
```

2. Ejecutar (comando para Windows):

```powershell
java -cp target/classes;target/dependency/* co.edu.escuelaing.interactiveblackboard.BBAppStarter
```

Acceder en el navegador a:

- `http://localhost:8080/status` - endpoint de estado
- `http://localhost:8080/index.html` - interfaz de dibujo colaborativo

Notas:
- En despliegues en nube asegúrese de usar `wss://` y configurar el puerto con la variable de entorno `PORT`.
