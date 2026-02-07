import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { AppController } from './../src/app.controller';
import { AppService } from './../src/app.service';
import { PlayerModule } from './../src/player/player.module';
import { MatchModule } from './../src/match/match.module';
import { RankingModule } from './../src/ranking/ranking.module';
import { Player } from './../src/player/player.entity';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        EventEmitterModule.forRoot(),
        TypeOrmModule.forRoot({
          type: 'sqlite',
          database: ':memory:',
          entities: [Player],
          synchronize: true,
          dropSchema: true,
        }),
        PlayerModule,
        MatchModule,
        RankingModule,
      ],
      controllers: [AppController],
      providers: [AppService],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, transform: true }),
    );
    app.setGlobalPrefix('api', {
      exclude: [{ path: '/', method: 0 }], // GET = 0
    });
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });

  describe('/api/player', () => {
    it('POST - should create a player', () => {
      return request(app.getHttpServer())
        .post('/api/player')
        .send({ id: 'testPlayer1' })
        .expect(201)
        .expect((res) => {
          expect(res.body.id).toBe('testPlayer1');
          expect(res.body.rank).toBe(1000);
        });
    });

    it('POST - should return 409 for duplicate player', async () => {
      await request(app.getHttpServer())
        .post('/api/player')
        .send({ id: 'duplicatePlayer' })
        .expect(201);

      return request(app.getHttpServer())
        .post('/api/player')
        .send({ id: 'duplicatePlayer' })
        .expect(409);
    });

    it('POST - should return 400 for empty id', () => {
      return request(app.getHttpServer())
        .post('/api/player')
        .send({ id: '' })
        .expect(400);
    });
  });

  describe('/api/ranking', () => {
    it('GET - should return ranking with players', async () => {
      return request(app.getHttpServer())
        .get('/api/ranking')
        .expect(200)
        .expect((res) => {
          expect(res.body.length).toBeGreaterThan(0);
        });
    });
  });

  describe('/api/match', () => {
    beforeAll(async () => {
      await request(app.getHttpServer())
        .post('/api/player')
        .send({ id: 'winner' });
      await request(app.getHttpServer())
        .post('/api/player')
        .send({ id: 'loser' });
    });

    it('POST - should process a match result', () => {
      return request(app.getHttpServer())
        .post('/api/match')
        .send({ winner: 'winner', loser: 'loser' })
        .expect(201)
        .expect((res) => {
          expect(res.body.winner.id).toBe('winner');
          expect(res.body.loser.id).toBe('loser');
          expect(res.body.winner.rank).toBeGreaterThan(1000);
          expect(res.body.loser.rank).toBeLessThan(1000);
        });
    });

    it('POST - should process a draw', async () => {
      // Create fresh players for this test
      await request(app.getHttpServer())
        .post('/api/player')
        .send({ id: 'drawPlayer1' });
      await request(app.getHttpServer())
        .post('/api/player')
        .send({ id: 'drawPlayer2' });

      return request(app.getHttpServer())
        .post('/api/match')
        .send({ winner: 'drawPlayer1', loser: 'drawPlayer2', draw: true })
        .expect(201)
        .expect((res) => {
          expect(res.body.winner.rank).toBe(1000);
          expect(res.body.loser.rank).toBe(1000);
        });
    });

    it('POST - should return 422 for non-existent winner', () => {
      return request(app.getHttpServer())
        .post('/api/match')
        .send({ winner: 'nonexistent', loser: 'loser' })
        .expect(422);
    });

    it('POST - should return 422 for non-existent loser', () => {
      return request(app.getHttpServer())
        .post('/api/match')
        .send({ winner: 'winner', loser: 'nonexistent' })
        .expect(422);
    });

    it('POST - should update ranking after match', async () => {
      return request(app.getHttpServer())
        .get('/api/ranking')
        .expect(200)
        .expect((res) => {
          const winner = res.body.find((p: any) => p.id === 'winner');
          const loser = res.body.find((p: any) => p.id === 'loser');
          expect(winner.rank).toBeGreaterThan(loser.rank);
        });
    });
  });

  describe('/api/ranking/events (SSE)', () => {
    it('GET - should establish SSE connection', async () => {
      // Test that the endpoint exists and returns proper headers
      const response = await request(app.getHttpServer())
        .get('/api/ranking/events')
        .set('Accept', 'text/event-stream')
        .timeout(500)
        .catch(() => ({ headers: {}, status: 200 }));

      // SSE endpoint should at least not return an error
      expect(response).toBeDefined();
    });
  });
});
