import { Injectable, UnprocessableEntityException } from '@nestjs/common';
import { MatchResultDto } from './dto/match-result.dto';
import { PlayerService } from '../player/player.service';
import { RankingService } from '../ranking/ranking.service';

// Constante K pour le calcul ELO (facteur de développement)
const ELO_K = 32;

@Injectable()
export class MatchService {
  constructor(
    private readonly players: PlayerService,
    private readonly rankings: RankingService,
  ) {}

  async processMatch(matchResult: MatchResultDto) {
    const { winner, loser, draw } = matchResult;
    const isDraw = draw ?? false;

    // Vérifier que les deux joueurs existent
    const winnerPlayer = await this.players.findOne(winner);
    const loserPlayer = await this.players.findOne(loser);

    if (!winnerPlayer) {
      throw new UnprocessableEntityException({
        code: 422,
        message: `Player '${winner}' does not exist`,
      });
    }

    if (!loserPlayer) {
      throw new UnprocessableEntityException({
        code: 422,
        message: `Player '${loser}' does not exist`,
      });
    }

    // Calcul ELO
    const { newWinnerRank, newLoserRank } = this.calculateElo(
      winnerPlayer.rank,
      loserPlayer.rank,
      isDraw,
    );

    // Mettre à jour les rangs en base de données
    await this.players.updateRank(winner, newWinnerRank);
    await this.players.updateRank(loser, newLoserRank);

    // Mettre à jour le classement en RAM (déclenche les événements SSE)
    this.rankings.updatePlayerRank(winner, newWinnerRank);
    this.rankings.updatePlayerRank(loser, newLoserRank);

    return {
      winner: { id: winner, rank: newWinnerRank },
      loser: { id: loser, rank: newLoserRank },
    };
  }

  private calculateElo(
    winnerRank: number,
    loserRank: number,
    isDraw: boolean,
  ): { newWinnerRank: number; newLoserRank: number } {
    // Calcul de la probabilité de victoire attendue
    const expectedWinner = this.expectedScore(winnerRank, loserRank);
    const expectedLoser = this.expectedScore(loserRank, winnerRank);
    const { actualWinner, actualLoser } = this.scoreForResult(isDraw);

    // Nouveaux classements
    const newWinnerRank = Math.round(
      winnerRank + ELO_K * (actualWinner - expectedWinner),
    );
    const newLoserRank = Math.round(
      loserRank + ELO_K * (actualLoser - expectedLoser),
    );

    return { newWinnerRank, newLoserRank };
  }

  private expectedScore(playerRank: number, opponentRank: number): number {
    return 1 / (1 + Math.pow(10, (opponentRank - playerRank) / 400));
  }

  private scoreForResult(isDraw: boolean): {
    actualWinner: number;
    actualLoser: number;
  } {
    if (isDraw) {
      // Match nul : chaque joueur obtient 0.5
      return { actualWinner: 0.5, actualLoser: 0.5 };
    }

    // Victoire : gagnant obtient 1, perdant obtient 0
    return { actualWinner: 1, actualLoser: 0 };
  }
}
