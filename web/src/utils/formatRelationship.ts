export const formatRelationship = (relationship: string) => {
    const relationships: Record<string, string> = {
        FATHER: 'Ayah',
        MOTHER: 'Ibu',
        GRANDFATHER: 'Kakek',
        GRANDMOTHER: 'Nenek',
        OTHER: 'Lainnya'
    };

    return relationships[relationship] || relationship;
};