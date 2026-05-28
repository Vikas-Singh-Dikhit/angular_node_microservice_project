const fs = require('fs');
const swaggerPath = './swagger.json';

const swaggerDoc = JSON.parse(fs.readFileSync(swaggerPath, 'utf8'));

// Add CRUD endpoints
swaggerDoc.paths['/admin/users'] = {
  get: {
    summary: 'Get all users (Requires admin role)',
    tags: ['Admin User Management'],
    security: [{ bearerAuth: [] }],
    responses: {
      '200': { description: 'Users fetched successfully' },
      '401': { description: 'Access Denied' },
      '403': { description: 'Requires admin role' }
    }
  },
  post: {
    summary: 'Create a new user/admin (Requires admin role)',
    tags: ['Admin User Management'],
    security: [{ bearerAuth: [] }],
    requestBody: {
      required: true,
      content: {
        'application/json': {
          schema: {
            type: 'object',
            required: ['email', 'password'],
            properties: {
              email: { type: 'string' },
              password: { type: 'string' },
              role: { type: 'string', enum: ['user', 'admin'] }
            }
          }
        }
      }
    },
    responses: {
      '201': { description: 'User created' },
      '409': { description: 'Email already exists' }
    }
  }
};

swaggerDoc.paths['/admin/users/{id}'] = {
  put: {
    summary: 'Update user email or role (Requires admin role)',
    tags: ['Admin User Management'],
    security: [{ bearerAuth: [] }],
    parameters: [{
      name: 'id',
      in: 'path',
      required: true,
      schema: { type: 'string' }
    }],
    requestBody: {
      required: true,
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              email: { type: 'string' },
              role: { type: 'string', enum: ['user', 'admin'] }
            }
          }
        }
      }
    },
    responses: {
      '200': { description: 'User updated' },
      '404': { description: 'User not found' }
    }
  },
  delete: {
    summary: 'Delete a user (Requires admin role)',
    tags: ['Admin User Management'],
    security: [{ bearerAuth: [] }],
    parameters: [{
      name: 'id',
      in: 'path',
      required: true,
      schema: { type: 'string' }
    }],
    responses: {
      '200': { description: 'User deleted' },
      '404': { description: 'User not found' }
    }
  }
};

swaggerDoc.paths['/users/notes'] = {
  get: {
    summary: 'Get private notes for logged in user',
    tags: ['User Private Notes'],
    security: [{ bearerAuth: [] }],
    responses: {
      '200': { description: 'Notes fetched successfully' }
    }
  },
  post: {
    summary: 'Create a private note',
    tags: ['User Private Notes'],
    security: [{ bearerAuth: [] }],
    requestBody: {
      required: true,
      content: {
        'application/json': {
          schema: {
            type: 'object',
            required: ['content'],
            properties: {
              content: { type: 'string' }
            }
          }
        }
      }
    },
    responses: {
      '201': { description: 'Note created successfully' }
    }
  }
};

swaggerDoc.paths['/users/notes/{id}'] = {
  delete: {
    summary: 'Delete a specific private note',
    tags: ['User Private Notes'],
    security: [{ bearerAuth: [] }],
    parameters: [{
      name: 'id',
      in: 'path',
      required: true,
      schema: { type: 'string' }
    }],
    responses: {
      '200': { description: 'Note deleted permanently' },
      '404': { description: 'Note not found' }
    }
  }
};

swaggerDoc.paths['/admin/settings'] = {
  get: {
    summary: 'Get global platform settings (Admin only)',
    tags: ['Global Settings'],
    security: [{ bearerAuth: [] }],
    responses: {
      '200': { description: 'Platform settings fetched successfully' }
    }
  },
  put: {
    summary: 'Update global platform settings (Admin only)',
    tags: ['Global Settings'],
    security: [{ bearerAuth: [] }],
    requestBody: {
      required: true,
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              maintenanceMode: { type: 'boolean' },
              globalAnnouncement: { type: 'string' },
              maxUsersAllowed: { type: 'number' }
            }
          }
        }
      }
    },
    responses: {
      '200': { description: 'Settings updated successfully' }
    }
  }
};



fs.writeFileSync(swaggerPath, JSON.stringify(swaggerDoc, null, 2));
console.log('Swagger updated!');
