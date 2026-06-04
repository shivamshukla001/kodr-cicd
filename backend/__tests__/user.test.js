import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from "../src/app.js"
import request from 'supertest';
import userModel from '../src/models/user.model.js';

let mongoServer;

beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.connect(uri);
})

afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
})

beforeEach(async () => {
    await userModel.deleteMany({});
})

describe('User API', () => {
    test('should create a new user', async () => {
        const response = await request(app)
            .post('/api/user')
            .send({ name: 'John Doe', email: "john.doe@example.com" })

        expect(response.status).toBe(201);
        expect(response.body).toHaveProperty('_id');
        expect(response.body.name).toBe('John Doe');
        expect(response.body.email).toBe('john.doe@example.com')
    })

    test('should not create a user with duplicate email', async () => {
        await request(app)
            .post('/api/user')
            .send({ name: 'John Doe', email: "john.doe@example.com" })

        const response = await request(app)
            .post('/api/user')
            .send({ name: 'Jane Doe', email: "john.doe@example.com" })

        expect(response.status).toBe(400);

    })

    test("Should not create a user with missing fields", async () => {
        const response = await request(app)
            .post('/api/user')
            .send({ name: 'John Doe' })

        expect(response.status).toBe(500);
    })
})
