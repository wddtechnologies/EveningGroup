import {
  ListingType,
  SkillCategory,
  SkillItem
} from '../models/skillzvilleModels.js';

export interface SkillFilterCriteria {
  searchQuery?: string;
  category?: SkillCategory | 'All';
  listingType?: ListingType | 'all';
}

export class SkillDataService {
  private skillsApiUrl: string;

  constructor(skillsApiUrl = '/api/skills') {
    this.skillsApiUrl = skillsApiUrl;
  }

  public async initializeSkills(): Promise<SkillItem[]> {
    const response = await fetch(this.skillsApiUrl);
    if (!response.ok) {
      throw new Error('Failed to load skills from REST API.');
    }
    return (await response.json()) as SkillItem[];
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
    const response = await fetch(this.skillsApiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newSkillInput)
    });

    if (!response.ok) {
      const errorBody = (await response.json().catch(() => ({}))) as { message?: string };
      throw new Error(errorBody.message || 'Failed to save skill via REST API.');
    }

    return (await response.json()) as SkillItem;
  }

  public async updateSkill(
    skillId: string,
    updatedFields: Partial<Omit<SkillItem, 'skillId' | 'ownerId'>>
  ): Promise<SkillItem | null> {
    const response = await fetch(`${this.skillsApiUrl}/${encodeURIComponent(skillId)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedFields)
    });

    if (response.status === 404) {
      return null;
    }

    if (!response.ok) {
      const errorBody = (await response.json().catch(() => ({}))) as { message?: string };
      throw new Error(errorBody.message || 'Failed to save skill via REST API.');
    }

    return (await response.json()) as SkillItem;
  }

  public async deleteSkill(skillId: string): Promise<boolean> {
    const response = await fetch(`${this.skillsApiUrl}/${encodeURIComponent(skillId)}`, {
      method: 'DELETE'
    });

    if (response.status === 404) {
      return false;
    }

    if (!response.ok) {
      throw new Error('Failed to delete skill via REST API.');
    }

    return true;
  }
}