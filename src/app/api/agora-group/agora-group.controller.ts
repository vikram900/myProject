import { Controller, Post, Get, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { CreateGroupDto } from './dto/create-group.dto';
import { AgoraGroupService } from './agora-group.service';
import { CreateUserDto } from './dto/create-user.dto';
import { GroupMembersDto } from './dto/group-members.dto';
import { ApiTags, ApiHeader } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/app/helpers/graurds/auth.gaurd';

@ApiTags('agora-group')
@Controller('api/agora')
export class AgoraGroupController {
  constructor(private readonly agoraGroupService: AgoraGroupService) {}

  /**
   * Create a new user
   * cURL:
   * curl -X POST http://localhost:3000/api/agora/users \
   * -H "Content-Type: application/json" \
   * -d '{"username": "testuser"}'
   */
  @Post('create-user')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  async createUser(@Body() createUserDto: CreateUserDto) {
    return this.agoraGroupService.createUser(createUserDto.username);
  }

  /**
   * Get user details
   * cURL:
   * curl -X GET http://localhost:3000/api/agora/users/testuser
   */
  @Get('user/:username')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  async getUser(@Param('username') username: string) {
    return this.agoraGroupService.getUser(username);
  }

  /**
   * Delete a user
   * cURL:
   * curl -X DELETE http://localhost:3000/api/agora/users/testuser
   */
  @Delete('user/:username')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  async deleteUser(@Param('username') username: string) {
    return this.agoraGroupService.deleteUser(username);
  }

  /**
   * Create a new group
   * cURL:
   * curl -X POST http://localhost:3000/api/agora/groups \
   * -H "Content-Type: application/json" \
   * -d '{"group_name": "Test Group", "created_by": "admin", "members": ["user1", "user2"]}'
   */
  @Post('create-group')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  async createGroup(@Body() createGroupDto: CreateGroupDto) {
    return this.agoraGroupService.createGroup(createGroupDto);
  }

  /**
   * Add users to a group
   * cURL:
   * curl -X POST http://localhost:3000/api/agora/groups/groupId123/users \
   * -H "Content-Type: application/json" \
   * -d '{"usernames": ["user3", "user4"]}'
   */
  @Post('add-user/:groupId')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  async addUsersToGroup(
    @Param('groupId') groupId: string,
    @Body() groupMembersDto: GroupMembersDto,
  ) {
    return this.agoraGroupService.addUsersToGroup(
      groupId,
      groupMembersDto.usernames,
    );
  }

  /**
   * Remove user from a group
   * cURL:
   * curl -X DELETE http://localhost:3000/api/agora/groups/groupId123/users/user3
   */
  @Delete('delete-user/:groupId/:username')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  async removeUserFromGroup(
    @Param('groupId') groupId: string,
    @Param('username') username: string,
  ) {
    return this.agoraGroupService.removeUserFromGroup(groupId, username);
  }

  /**
   * Get group members
   * cURL:
   * curl -X GET http://localhost:3000/api/agora/groups/groupId123/users
   */
  @Get('group/:groupId/users')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  async getGroupMembers(@Param('groupId') groupId: string) {
    return this.agoraGroupService.getGroupMembers(groupId);
  }
  /**
   * Delete a group
   * cURL:
   * curl -X DELETE http://localhost:3000/api/agora/groups/groupId123
   */
  @Delete('group/:groupId')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  async deleteGroup(@Param('groupId') groupId: string) {
    return this.agoraGroupService.deleteGroup(groupId);
  }
}
