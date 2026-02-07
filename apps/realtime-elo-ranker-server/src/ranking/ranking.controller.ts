import {
  Controller,
  Get,
  Sse,
  NotFoundException,
  MessageEvent,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { RankingService, RankingUpdate } from './ranking.service';

@Controller('ranking')
export class RankingController {
  constructor(private readonly rankingService: RankingService) {}

  @Get()
  getRanking() {
    const ranking = this.rankingService.getRanking();
    if (ranking.length === 0) {
      throw new NotFoundException({ code: 404, message: 'No players found' });
    }
    return ranking;
  }

  @Sse('events')
  subscribeToEvents(): Observable<MessageEvent> {
    const eventEmitter = this.rankingService.getEventEmitter();

    return new Observable<MessageEvent>((subscriber) => {
      const listener = (update: RankingUpdate) => {
        subscriber.next({
          data: update,
        } as MessageEvent);
      };

      eventEmitter.on('ranking.update', listener);

      // Nettoyage lors de la déconnexion du client
      return () => {
        eventEmitter.removeListener('ranking.update', listener);
      };
    });
  }
}
