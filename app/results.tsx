import React from 'react';
import { View, ScrollView, StyleSheet, Linking, Alert, Share, Platform } from 'react-native';
import { Text, Button, Card, ActivityIndicator, IconButton, Surface } from 'react-native-paper';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';

interface GiftRecommendation {
  title: string;
  description: string;
  priceRange?: string;
  link?: string;
}

export default function ResultsScreen() {
  const router = useRouter();
  const { recommendations } = useLocalSearchParams<{ recommendations: string }>();
  const [isLoading, setIsLoading] = React.useState(false);
  const [parsedRecommendations, setParsedRecommendations] = React.useState<GiftRecommendation[]>([]);

  React.useEffect(() => {
    try {
      if (recommendations) {
        const parsed = JSON.parse(recommendations);
        if (Array.isArray(parsed)) {
          setParsedRecommendations(parsed);
        } else {
          throw new Error('Invalid recommendations format');
        }
      }
    } catch (error) {
      console.error('Error parsing recommendations:', error);
      Alert.alert('Error', 'Failed to load recommendations. Please try again.');
      router.back();
    }
  }, [recommendations]);

  const handleRegenerate = () => {
    router.back();
  };

  const handleOpenLink = async (link?: string) => {
    if (link) {
      try {
        await Linking.openURL(link);
      } catch (error) {
        Alert.alert('Error', 'Could not open the link. Please try again later.');
      }
    }
  };

  const handleShare = async (recommendation: GiftRecommendation) => {
    try {
      await Share.share({
        message: `Check out this gift idea: ${recommendation.title}\n${recommendation.description}\n${recommendation.link || ''}`,
      });
    } catch (error) {
      Alert.alert('Error', 'Could not share the recommendation.');
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
        <Text>Generating recommendations...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Surface style={styles.header} elevation={2}>
        <Text style={styles.title}>
          Gift Recommendations
        </Text>
        <Text style={styles.subtitle}>
          {parsedRecommendations.length} suggestions found
        </Text>
      </Surface>

      {parsedRecommendations.length === 0 ? (
        <View style={styles.emptyContainer}>
          <MaterialCommunityIcons name="gift-outline" size={64} color="#666" />
          <Text style={styles.emptyTitle}>
            No Recommendations Found
          </Text>
          <Text style={styles.emptyText}>
            We couldn't find any matching gifts for your criteria. Try adjusting your preferences.
          </Text>
          <Button 
            mode="contained" 
            onPress={handleRegenerate} 
            style={styles.button}
            icon="refresh"
          >
            Try Again
          </Button>
        </View>
      ) : (
        <View style={styles.cardsContainer}>
          {parsedRecommendations.map((recommendation, index) => (
            <Card key={index} style={styles.card} mode="elevated">
              <Card.Content>
                <View style={styles.cardHeader}>
                  <MaterialCommunityIcons name="gift" size={24} color="#6200ee" />
                  <Text style={styles.cardTitle}>
                    {recommendation.title}
                  </Text>
                </View>
                <Text style={styles.cardDescription}>
                  {recommendation.description}
                </Text>
                {recommendation.priceRange && (
                  <View style={styles.priceContainer}>
                    <MaterialCommunityIcons name="currency-inr" size={16} color="#666" />
                    <Text style={styles.priceRange}>
                      {recommendation.priceRange}
                    </Text>
                  </View>
                )}
              </Card.Content>
              <Card.Actions style={styles.cardActions}>
                {recommendation.link && (
                  <Button 
                    mode="contained" 
                    onPress={() => handleOpenLink(recommendation.link)}
                    icon="open-in-new"
                    style={styles.viewButton}
                  >
                    View Details
                  </Button>
                )}
                <IconButton
                  icon="share-variant"
                  size={24}
                  onPress={() => handleShare(recommendation)}
                  style={styles.shareButton}
                />
              </Card.Actions>
            </Card>
          ))}
        </View>
      )}

      <Button
        mode="outlined"
        onPress={handleRegenerate}
        style={styles.button}
        icon="refresh"
      >
        Generate New Recommendations
      </Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 16,
    backgroundColor: '#fff',
    marginBottom: 16,
  },
  title: {
    textAlign: 'center',
    color: '#1a1a1a',
    fontSize: 24,
    fontWeight: 'bold',
  },
  subtitle: {
    textAlign: 'center',
    color: '#666',
    marginTop: 4,
    fontSize: 14,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  loadingText: {
    marginTop: 16,
    color: '#666',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    backgroundColor: '#fff',
    margin: 16,
    borderRadius: 12,
  },
  emptyTitle: {
    marginTop: 16,
    marginBottom: 8,
    color: '#1a1a1a',
    fontSize: 20,
    fontWeight: 'bold',
  },
  emptyText: {
    textAlign: 'center',
    marginBottom: 24,
    color: '#666',
    fontSize: 16,
  },
  cardsContainer: {
    padding: 16,
  },
  card: {
    marginBottom: 16,
    borderRadius: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    marginLeft: 8,
    color: '#1a1a1a',
    fontSize: 18,
    fontWeight: '500',
  },
  cardDescription: {
    marginBottom: 12,
    color: '#333',
    lineHeight: 20,
    fontSize: 14,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  priceRange: {
    color: '#666',
    marginLeft: 4,
    fontSize: 12,
  },
  cardActions: {
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingBottom: 8,
  },
  viewButton: {
    flex: 1,
    marginRight: 8,
  },
  shareButton: {
    backgroundColor: '#f0f0f0',
  },
  button: {
    margin: 16,
  },
}); 