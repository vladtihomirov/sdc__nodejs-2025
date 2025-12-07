const http = require('http');
const url = require('url');
const { StudentRepository } = require('./student');
const BackupService = require('./backup-service');
const Logger = require('./logger').getInstance();
const path = require('path');

const PORT = 3000;

const studentRepository = new StudentRepository();

const backupService = new BackupService(
    async () => studentRepository.getAllStudents(),
    5000,
    path.join(process.cwd(), 'backups')
);

backupService.on('backup-completed', ({ filename, timestamp }) => {
    Logger.log(`Backup completed: ${filename} at ${timestamp}`);
});

backupService.on('backup-error', (error) => {
    Logger.error('Backup error:', error);
});

function parseBody(req) {
    return new Promise((resolve, reject) => {
        let body = '';
        req.on('data', chunk => {
            body += chunk.toString();
        });
        req.on('end', () => {
            try {
                resolve(body ? JSON.parse(body) : {});
            } catch (e) {
                reject(new Error('Invalid JSON'));
            }
        });
        req.on('error', reject);
    });
}

function sendJSON(res, statusCode, data) {
    res.writeHead(statusCode, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(data, null, 2));
}

function sendError(res, statusCode, message) {
    sendJSON(res, statusCode, { error: message });
}

const routeHandlers = {
    getAllStudents: async (req, res, params) => {
        const students = studentRepository.getAllStudents();
        sendJSON(res, 200, students);
    },
    addStudent: async (req, res, params) => {
        const body = await parseBody(req);
        const { id, name, age, group } = body;

        if (!id || !name || !age || !group) {
            sendError(res, 400, 'Missing required fields: id, name, age, group');
            return;
        }

        try {
            const student = studentRepository.addStudent(id, name, age, group);
            sendJSON(res, 201, student);
        } catch (error) {
            sendError(res, 400, error.message);
        }
    },
    getStudentById: async (req, res, params) => {
        const id = parseInt(params.id);
        const student = studentRepository.getStudentById(id);

        if (!student) {
            sendError(res, 404, `Student with id ${id} not found`);
            return;
        }

        sendJSON(res, 200, student);
    },
    updateStudent: async (req, res, params) => {
        const id = parseInt(params.id);
        const body = await parseBody(req);
        const { name, age, group } = body;

        if (!name || !age || !group) {
            sendError(res, 400, 'Missing required fields: name, age, group');
            return;
        }

        try {
            const student = studentRepository.updateStudent(id, name, age, group);
            sendJSON(res, 200, student);
        } catch (error) {
            sendError(res, 404, error.message);
        }
    },
    removeStudent: async (req, res, params) => {
        const id = parseInt(params.id);

        try {
            const student = studentRepository.removeStudent(id);
            sendJSON(res, 200, { message: 'Student removed successfully', student });
        } catch (error) {
            sendError(res, 404, error.message);
        }
    },
    getStudentsByGroup: async (req, res, params) => {
        const groupId = decodeURIComponent(params.groupId);
        const students = studentRepository.getStudentsByGroup(groupId);
        sendJSON(res, 200, students);
    },
    getAverageAge: async (req, res, params) => {
        const averageAge = studentRepository.calculateAverageAge();
        sendJSON(res, 200, { averageAge });
    },
    loadStudents: async (req, res, params) => {
        const students = studentRepository.loadFromFile();
        sendJSON(res, 200, students);
    },
    startBackup: async (req, res, params) => {
        if (backupService.isRunning()) {
            sendJSON(res, 200, { message: 'Backup service is already running', status: 'running' });
        } else {
            backupService.start();
            sendJSON(res, 200, { message: 'Backup service started', status: 'running' });
        }
    },
    stopBackup: async (req, res, params) => {
        if (!backupService.isRunning()) {
            sendJSON(res, 200, { message: 'Backup service is already stopped', status: 'stopped' });
        } else {
            backupService.stop();
            sendJSON(res, 200, { message: 'Backup service stopped', status: 'stopped' });
        }
    },
    getBackupStatus: async (req, res, params) => {
        const status = backupService.getStatus();
        sendJSON(res, 200, { status });
    }
};

const routes = [
    { method: 'GET', pattern: /^\/api\/students\/average-age$/, handler: routeHandlers.getAverageAge },
    { method: 'GET', pattern: /^\/api\/students\/group\/(.+)$/, handler: routeHandlers.getStudentsByGroup, params: ['groupId'] },
    { method: 'GET', pattern: /^\/api\/students\/(\d+)$/, handler: routeHandlers.getStudentById, params: ['id'] },
    { method: 'PUT', pattern: /^\/api\/students\/(\d+)$/, handler: routeHandlers.updateStudent, params: ['id'] },
    { method: 'DELETE', pattern: /^\/api\/students\/(\d+)$/, handler: routeHandlers.removeStudent, params: ['id'] },
    { method: 'GET', pattern: /^\/api\/students$/, handler: routeHandlers.getAllStudents },
    { method: 'POST', pattern: /^\/api\/students$/, handler: routeHandlers.addStudent },

    { method: 'POST', pattern: /^\/api\/backup\/start$/, handler: routeHandlers.startBackup },
    { method: 'POST', pattern: /^\/api\/backup\/stop$/, handler: routeHandlers.stopBackup },
    { method: 'GET', pattern: /^\/api\/backup\/status$/, handler: routeHandlers.getBackupStatus }
];

function matchRoute(method, pathname) {
    for (const route of routes) {
        if (route.method === method) {
            const match = pathname.match(route.pattern);
            if (match) {
                const params = {};
                if (route.params && match.length > 1) {
                    route.params.forEach((paramName, index) => {
                        params[paramName] = match[index + 1];
                    });
                }
                return { handler: route.handler, params };
            }
        }
    }
    return null;
}

const server = http.createServer(async (req, res) => {
    const parsedUrl = url.parse(req.url, true);
    const pathname = parsedUrl.pathname;
    const method = req.method;

    try {
        const matchedRoute = matchRoute(method, pathname);

        if (matchedRoute) {
            await matchedRoute.handler(req, res, matchedRoute.params);
        } else {
            sendError(res, 404, 'Route not found');
        }

    } catch (error) {
        Logger.error('Server error:', error);
        sendError(res, 500, 'Internal server error');
    }
});

server.listen(PORT, () => {
    Logger.custom('HTTP Server', `Server is running on http://localhost:${PORT}`);

    let endpoints = '';
    routes.forEach(route => {
        let path = route.pattern.source
            .replace(/^\^/, '')
            .replace(/\$$/, '')
            .replace(/\\\//g, '/')
            .replace(/\(\\d\+\)/g, ':number')
            .replace(/\(\.\+\)/g, ':string');

        const method = route.method.padEnd(6);
        endpoints += `\n  ${method} ${path}`;
    });
    Logger.custom('HTTP Server', `Available endpoints:${endpoints}\n`);
});

process.on('SIGINT', () => {
    Logger.warn('Shutting down super-puper server...');
    backupService.stop();
    server.close(() => {
        Logger.warn('super-puper server is closed');
        process.exit(0);
    });
});

