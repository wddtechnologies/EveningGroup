import {
  ListingType,
  SkillCategory,
  SkillItem,
  SkillzvilleSeedData
} from '../models/skillzvilleModels.js';

const SKILLS_STORAGE_KEY = 'skillzvilleSkills';

export interface SkillFilterCriteria {
  searchQuery?: string;
  category?: SkillCategory | 'All';
  listingType?: ListingType | 'all';
}

export class SkillDataService {
  private seedFilePath: string;

  constructor(seedFilePath = './data/skillzvilleSeed.json') {
    this.seedFilePath = seedFilePath;
  }

  public async initializeSkills(): Promise<SkillItem[]> {
    const existingSkillsJson = localStorage.getItem(SKILLS_STORAGE_KEY);
    if (existingSkillsJson) {
      return JSON.parse(existingSkillsJson) as SkillItem[];
    }

    const response = await fetch(this.seedFilePath);
    if (!response.ok) {
      throw new Error(`Failed to load seed skills from ${this.seedFilePath}`);
    }

    const seedData = (await response.json()) as SkillzvilleSeedData;
    localStorage.setItem(SKILLS_STORAGE_KEY, JSON.stringify(seedData.skills));
    return seedData.skills;
  }

  public async getAllSkills(): Promise<SkillItem[]> {
    return this.initializeSkills();
  }

  public async filterSkills(criteria: SkillFilterCriteria): Promise<SkillItem[]> {
    const allSkills = await this.initializeSkills();
    const normalizedQuery = (criteria.searchQuery ?? '').trim().toLowerCase();

    return allSkills.filter((skill) => {
      const matchesCategory =
        !criteria.category || criteria.category === 'All' || skill.category === criteria.category;

      const matchesListingType =
        !criteria.listingType ||
        criteria.listingType === 'all' ||
        skill.listingType === criteria.listingType;

      const matchesQuery =
        normalizedQuery.length === 0 ||
        skill.title.toLowerCase().includes(normalizedQuery) ||
        skill.skillName.toLowerCase().includes(normalizedQuery) ||
        skill.description.toLowerCase().includes(normalizedQuery) ||
        skill.ownerName.toLowerCase().includes(normalizedQuery);

      return matchesCategory && matchesListingType && matchesQuery;
    });
  }

  public async getSkillsByOwner(ownerId: string): Promise<{
    offeredSkills: SkillItem[];
    requestedSkills: SkillItem[];
  }> {
    const allSkills = await this.initializeSkills();
    const userSkills = allSkills.filter((skill) => skill.ownerId === ownerId);

    return {
      offeredSkills: userSkills.filter((skill) => skill.listingType === 'offer'),
      requestedSkills: userSkills.filter((skill) => skill.listingType === 'request')
    };
  }

  public async createSkill(
    newSkillInput: Omit<SkillItem, 'skillId' | 'createdDate' | 'status'>
  ): Promise<SkillItem> {
    const allSkills = await this.initializeSkills();

    const createdSkill: SkillItem = {
      ...newSkillInput,
      skillId: `skill-${Date.now()}`,
      status: 'available',
      createdDate: new Date().toISOString().split('T')[0]
    };

    const updatedSkills = [createdSkill, ...allSkills];
    localStorage.setItem(SKILLS_STORAGE_KEY, JSON.stringify(updatedSkills));
    return createdSkill;
  }

  public async updateSkill(
    skillId: string,
    updatedFields: Partial<Omit<SkillItem, 'skillId' | 'ownerId'>>
  ): Promise<SkillItem | null> {
    const allSkills = await this.initializeSkills();
    let updatedItem: SkillItem | null = null;

    const updatedSkills = allSkills.map((skill) => {
      if (skill.skillId === skillId) {
        updatedItem = { ...skill, ...updatedFields };
        return updatedItem;
      }
      return skill;
    });

    if (updatedItem) {
      localStorage.setItem(SKILLS_STORAGE_KEY, JSON.stringify(updatedSkills));
    }

    return updatedItem;
  }

  public async deleteSkill(skillId: string): Promise<boolean> {
    const allSkills = await this.initializeSkills();
    const filteredSkills = allSkills.filter((skill) => skill.skillId !== skillId);

    if (filteredSkills.length === allSkills.length) {
      return false;
    }

    localStorage.setItem(SKILLS_STORAGE_KEY, JSON.stringify(filteredSkills));
    return true;
  }

  public async resetDemoData(): Promise<SkillItem[]> {
    localStorage.removeItem(SKILLS_STORAGE_KEY);
    return this.initializeSkills();
  }
}