import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export interface AdAccountConnectionAttributes {
  id: string;
  userId: string;
  platform: 'google' | 'facebook' | 'microsoft' | 'linkedin';
  accountId: string;
  accountName: string;
  accessToken: string;
  refreshToken?: string;
  tokenExpiry: Date;
  permissions: string[];
  status: 'active' | 'expired' | 'revoked' | 'error';
  lastSync: Date;
  syncStatus: 'pending' | 'syncing' | 'completed' | 'failed';
  lastSyncError?: string;
  accountInfo: {
    currency: string;
    timezone: string;
    accountType: string;
    permissions: string[];
  };
  syncSettings: {
    autoSync: boolean;
    syncFrequency: 'hourly' | 'daily' | 'weekly';
    syncCampaigns: boolean;
    syncAudiences: boolean;
    syncKeywords: boolean;
    syncPerformance: boolean;
  };
  metadata: any; // Additional platform-specific data
  createdAt: Date;
  updatedAt: Date;
}

export interface AdAccountConnectionCreationAttributes 
  extends Omit<AdAccountConnectionAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

export class AdAccountConnection implements AdAccountConnectionAttributes {
  public id!: string;
  public userId!: string;
  public platform!: 'google' | 'facebook' | 'microsoft' | 'linkedin';
  public accountId!: string;
  public accountName!: string;
  public accessToken!: string;
  public refreshToken?: string;
  public tokenExpiry!: Date;
  public permissions!: string[];
  public status!: 'active' | 'expired' | 'revoked' | 'error';
  public lastSync!: Date;
  public syncStatus!: 'pending' | 'syncing' | 'completed' | 'failed';
  public lastSyncError?: string;
  public accountInfo!: {
    currency: string;
    timezone: string;
    accountType: string;
    permissions: string[];
  };
  public syncSettings!: {
    autoSync: boolean;
    syncFrequency: 'hourly' | 'daily' | 'weekly';
    syncCampaigns: boolean;
    syncAudiences: boolean;
    syncKeywords: boolean;
    syncPerformance: boolean;
  };
  public metadata!: any;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;



  // Instance methods
  public isTokenExpired(): boolean {
    return new Date() > this.tokenExpiry;
  }

  public needsSync(): boolean {
    if (!this.syncSettings.autoSync) return false;
    
    const now = new Date();
    const lastSync = new Date(this.lastSync);
    
    switch (this.syncSettings.syncFrequency) {
      case 'hourly':
        return now.getTime() - lastSync.getTime() > 3600000; // 1 hour
      case 'daily':
        return now.getTime() - lastSync.getTime() > 86400000; // 24 hours
      case 'weekly':
        return now.getTime() - lastSync.getTime() > 604800000; // 7 days
      default:
        return false;
    }
  }

  public async updateSyncStatus(status: 'pending' | 'syncing' | 'completed' | 'failed', error?: string): Promise<void> {
    const updateData: any = { syncStatus: status };
    
    if (error) {
      updateData.lastSyncError = error;
    }
    if (status === 'completed') {
      updateData.lastSync = new Date();
      updateData.lastSyncError = null;
    }
    
    await AdAccountConnection.updateById(this.id, updateData);
    
    // Update current instance
    this.syncStatus = status;
    if (error) this.lastSyncError = error;
    if (status === 'completed') {
      this.lastSync = new Date();
      this.lastSyncError = undefined;
    }
  }

  // Static methods
  public static async create(data: AdAccountConnectionCreationAttributes): Promise<AdAccountConnection> {
    const connection = await prisma.adAccountConnection.create({
      data: {
        ...data,
        permissions: data.permissions as any,
        accountInfo: data.accountInfo as any,
        syncSettings: data.syncSettings as any,
        metadata: data.metadata as any
      }
    });
    return new AdAccountConnection(connection as AdAccountConnectionAttributes);
  }

  public static async findById(id: string): Promise<AdAccountConnection | null> {
    const connection = await prisma.adAccountConnection.findUnique({
      where: { id }
    });
    return connection ? new AdAccountConnection(connection as AdAccountConnectionAttributes) : null;
  }

  public static async findByUserId(userId: string): Promise<AdAccountConnection[]> {
    const connections = await prisma.adAccountConnection.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });
    return connections.map(conn => new AdAccountConnection(conn as AdAccountConnectionAttributes));
  }

  public static async findByUserAndPlatform(userId: string, platform: string): Promise<AdAccountConnection[]> {
    const connections = await prisma.adAccountConnection.findMany({
      where: { 
        userId,
        platform: platform as any
      },
      orderBy: { createdAt: 'desc' }
    });
    return connections.map(conn => new AdAccountConnection(conn as AdAccountConnectionAttributes));
  }

  public static async findActiveConnections(userId?: string): Promise<AdAccountConnection[]> {
    const whereClause: any = { status: 'active' };
    if (userId) {
      whereClause.userId = userId;
    }
    
    const connections = await prisma.adAccountConnection.findMany({
      where: whereClause,
      orderBy: { lastSync: 'desc' }
    });
    return connections.map(conn => new AdAccountConnection(conn as AdAccountConnectionAttributes));
  }

  public static async findExpiredTokens(): Promise<AdAccountConnection[]> {
    const connections = await prisma.adAccountConnection.findMany({
      where: {
        tokenExpiry: { lt: new Date() },
        status: 'active'
      }
    });
    return connections.map(conn => new AdAccountConnection(conn as AdAccountConnectionAttributes));
  }

  public static async findConnectionsNeedingSync(): Promise<AdAccountConnection[]> {
    const oneHourAgo = new Date(Date.now() - 3600000);
    const oneDayAgo = new Date(Date.now() - 86400000);
    const oneWeekAgo = new Date(Date.now() - 604800000);
    
    const connections = await prisma.adAccountConnection.findMany({
      where: {
        status: 'active',
        syncSettings: {
          path: ['autoSync'],
          equals: true
        },
        OR: [
          {
            syncSettings: {
              path: ['syncFrequency'],
              equals: 'hourly'
            },
            lastSync: { lt: oneHourAgo }
          },
          {
            syncSettings: {
              path: ['syncFrequency'],
              equals: 'daily'
            },
            lastSync: { lt: oneDayAgo }
          },
          {
            syncSettings: {
              path: ['syncFrequency'],
              equals: 'weekly'
            },
            lastSync: { lt: oneWeekAgo }
          }
        ]
      }
    });
    return connections.map(conn => new AdAccountConnection(conn as AdAccountConnectionAttributes));
  }

  public static async updateById(id: string, data: Partial<AdAccountConnectionAttributes>): Promise<AdAccountConnection | null> {
    const connection = await prisma.adAccountConnection.update({
      where: { id },
      data: {
        ...data,
        permissions: data.permissions as any,
        accountInfo: data.accountInfo as any,
        syncSettings: data.syncSettings as any,
        metadata: data.metadata as any
      }
    });
    return new AdAccountConnection(connection as AdAccountConnectionAttributes);
  }

  public static async deleteById(id: string): Promise<boolean> {
    try {
      await prisma.adAccountConnection.delete({
        where: { id }
      });
      return true;
    } catch {
      return false;
    }
  }

  constructor(data: AdAccountConnectionAttributes) {
    Object.assign(this, data);
  }
}

export default AdAccountConnection;