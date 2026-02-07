"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PlayerService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const player_entity_1 = require("./player.entity");
const ranking_service_1 = require("../ranking/ranking.service");
let PlayerService = class PlayerService {
    playerRepository;
    rankingService;
    constructor(playerRepository, rankingService) {
        this.playerRepository = playerRepository;
        this.rankingService = rankingService;
    }
    async create(createPlayerDto) {
        const { id } = createPlayerDto;
        if (!id || id.trim() === '') {
            throw new common_1.BadRequestException({
                code: 400,
                message: 'Player ID is required',
            });
        }
        const existingPlayer = await this.playerRepository.findOne({
            where: { id },
        });
        if (existingPlayer) {
            throw new common_1.ConflictException({
                code: 409,
                message: 'Player already exists',
            });
        }
        const player = this.playerRepository.create({ id, rank: 1000 });
        await this.playerRepository.save(player);
        this.rankingService.addPlayer({ id: player.id, rank: player.rank });
        return player;
    }
    async findOne(id) {
        return this.playerRepository.findOne({ where: { id } });
    }
    async findAll() {
        return this.playerRepository.find();
    }
    async updateRank(id, newRank) {
        await this.playerRepository.update(id, { rank: newRank });
        return this.playerRepository.findOne({ where: { id } });
    }
};
exports.PlayerService = PlayerService;
exports.PlayerService = PlayerService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(player_entity_1.Player)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        ranking_service_1.RankingService])
], PlayerService);
//# sourceMappingURL=player.service.js.map