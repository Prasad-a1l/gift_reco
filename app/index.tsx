import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, Alert, Platform } from 'react-native';
import { TextInput, Button, Text, SegmentedButtons, HelperText, ActivityIndicator } from 'react-native-paper';
import { useRouter } from 'expo-router';
import axios from 'axios';

// Gemini API Configuration
const GEMINI_API_KEY = 'AIzaSyDrXMA5xHA98XU6PIRkttaSFuTdd8idK4Q';
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1/models/gemini-2.0-flash:generateContent';

// Validate API key format
const isValidApiKey = (key: string) => {
  return key.startsWith('AIza') && key.length > 30;
};

// Define types for our recommendations
type GiftRecommendation = {
  title: string;
  description: string;
  priceRange: string;
  link: string;
};

type AgeGroup = 'young' | 'adult';
type Gender = 'male' | 'female';
type Relation = 'friend' | 'father' | 'mother';

type RecommendationsByRelation = {
  [key in Relation]: GiftRecommendation[];
};

type RecommendationsByAge = {
  [key in AgeGroup]: RecommendationsByRelation;
};

type RecommendationsByGender = {
  [key in Gender]: RecommendationsByAge;
};

// Local gift recommendations database with proper typing
const LOCAL_RECOMMENDATIONS: RecommendationsByGender = {
  male: {
    young: {
      friend: [
        {
          title: "Wireless Gaming Headset",
          description: "High-quality gaming headset with noise cancellation and comfortable ear cushions",
          priceRange: "₹2000-₹4000",
          link: "https://example.com/gaming-headset"
        },
        {
          title: "Smart Watch",
          description: "Fitness tracker with heart rate monitor and smartphone notifications",
          priceRange: "₹3000-₹5000",
          link: "https://example.com/smart-watch"
        }
      ],
      father: [
        {
          title: "Leather Wallet",
          description: "Premium genuine leather wallet with multiple card slots",
          priceRange: "₹1000-₹2000",
          link: "https://example.com/leather-wallet"
        },
        {
          title: "Coffee Maker",
          description: "Automatic coffee maker with timer and keep-warm function",
          priceRange: "₹2500-₹4000",
          link: "https://example.com/coffee-maker"
        }
      ],
      mother: [] // Empty array for mother relation
    },
    adult: {
      friend: [
        {
          title: "Bluetooth Speaker",
          description: "Portable speaker with 12-hour battery life and water resistance",
          priceRange: "₹1500-₹3000",
          link: "https://example.com/bluetooth-speaker"
        },
        {
          title: "Gym Bag",
          description: "Spacious gym bag with separate shoe compartment",
          priceRange: "₹1000-₹2000",
          link: "https://example.com/gym-bag"
        }
      ],
      father: [
        {
          title: "Massage Chair Cushion",
          description: "Electric massage cushion with heat function",
          priceRange: "₹3000-₹5000",
          link: "https://example.com/massage-cushion"
        },
        {
          title: "Digital Photo Frame",
          description: "10-inch digital photo frame with cloud storage",
          priceRange: "₹4000-₹6000",
          link: "https://example.com/photo-frame"
        }
      ],
      mother: [] // Empty array for mother relation
    }
  },
  female: {
    young: {
      friend: [
        {
          title: "Makeup Kit",
          description: "Complete makeup set with brushes and case",
          priceRange: "₹1500-₹3000",
          link: "https://example.com/makeup-kit"
        },
        {
          title: "Fashion Handbag",
          description: "Trendy handbag with multiple compartments",
          priceRange: "₹2000-₹4000",
          link: "https://example.com/handbag"
        }
      ],
      mother: [
        {
          title: "Spa Gift Set",
          description: "Luxury spa products including bath salts and candles",
          priceRange: "₹2000-₹3500",
          link: "https://example.com/spa-set"
        },
        {
          title: "Silk Scarf",
          description: "Hand-painted silk scarf with elegant design",
          priceRange: "₹1500-₹2500",
          link: "https://example.com/silk-scarf"
        }
      ],
      father: [] // Empty array for father relation
    },
    adult: {
      friend: [
        {
          title: "Smart Water Bottle",
          description: "Temperature-controlled water bottle with hydration tracking",
          priceRange: "₹2500-₹4000",
          link: "https://example.com/water-bottle"
        },
        {
          title: "Yoga Mat Set",
          description: "Premium yoga mat with carrying strap and blocks",
          priceRange: "₹2000-₹3500",
          link: "https://example.com/yoga-set"
        }
      ],
      mother: [
        {
          title: "Electric Kettle",
          description: "Stainless steel kettle with temperature control",
          priceRange: "₹1500-₹2500",
          link: "https://example.com/electric-kettle"
        },
        {
          title: "Gardening Tools Set",
          description: "Complete gardening tools with storage case",
          priceRange: "₹2000-₹3500",
          link: "https://example.com/gardening-tools"
        }
      ],
      father: [] // Empty array for father relation
    }
  }
};

export default function HomeScreen() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [gender, setGender] = useState('');
  const [age, setAge] = useState('');
  const [relation, setRelation] = useState('');
  const [profession, setProfession] = useState('');
  const [hobbies, setHobbies] = useState('');
  const [occasion, setOccasion] = useState('');
  const [budget, setBudget] = useState('');

  const validateForm = () => {
    if (!gender || !age || !relation || !profession || !hobbies || !occasion || !budget) {
      Alert.alert('Error', 'Please fill in all fields');
      return false;
    }
    return true;
  };

  const generatePrompt = () => {
    return `Generate 3 gift recommendations for a ${age}-year-old ${gender} who is your ${relation}. 
    They are a ${profession} and interested in ${hobbies}. 
    The occasion is ${occasion} and the budget is ₹${budget}.
    For each recommendation, provide:
    1. A creative title
    2. A detailed description
    3. An estimated price range
    4. A relevant online shopping link (if applicable)
    
    Format the response as a JSON array with objects containing: title, description, priceRange, and link.
    Example format:
    [
      {
        "title": "Gift Name",
        "description": "Detailed description",
        "priceRange": "₹1000-₹2000",
        "link": "https://example.com"
      }
    ]
    
    Return only the JSON array, no additional text or formatting.`;
  };

  const getLocalRecommendations = (): GiftRecommendation[] => {
    const ageGroup: AgeGroup = parseInt(age) < 30 ? 'young' : 'adult';
    const genderKey = gender.toLowerCase() as Gender;
    const relationKey = relation.toLowerCase() as Relation;
    
    const recommendations = LOCAL_RECOMMENDATIONS[genderKey]?.[ageGroup]?.[relationKey] || [];
    
    // Filter by budget
    const budgetNum = parseInt(budget);
    return recommendations.filter((item: GiftRecommendation) => {
      const priceRange = item.priceRange.split('-');
      const minPrice = parseInt(priceRange[0].replace('₹', ''));
      const maxPrice = parseInt(priceRange[1].replace('₹', ''));
      return budgetNum >= minPrice && budgetNum <= maxPrice;
    });
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    // Validate API key before making the request
    if (!isValidApiKey(GEMINI_API_KEY)) {
      Alert.alert(
        'API Key Error',
        'Invalid Gemini API key format. Please check your API key configuration.',
        [
          {
            text: 'Use Local Recommendations',
            onPress: () => {
              const localRecommendations = getLocalRecommendations();
              if (localRecommendations.length > 0) {
                router.push({
                  pathname: '/results',
                  params: { recommendations: JSON.stringify(localRecommendations) }
                });
              } else {
                Alert.alert('Error', 'No local recommendations available for these criteria.');
              }
            }
          },
          { text: 'Cancel', style: 'cancel' }
        ]
      );
      return;
    }

    setIsLoading(true);
    try {
      const response = await axios.post(
        `${GEMINI_API_URL}?key=${GEMINI_API_KEY}`,
        {
          contents: [{
            parts: [{
              text: generatePrompt()
            }]
          }],
          generationConfig: {
            temperature: 0.7,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 1024,
          },
          safetySettings: [
            {
              category: "HARM_CATEGORY_HARASSMENT",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            },
            {
              category: "HARM_CATEGORY_HATE_SPEECH",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            },
            {
              category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            },
            {
              category: "HARM_CATEGORY_DANGEROUS_CONTENT",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            }
          ]
        },
        {
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      if (!response.data.candidates?.[0]?.content?.parts?.[0]?.text) {
        throw new Error('Invalid response format from API');
      }

      // Clean the response text to ensure it's valid JSON
      const responseText = response.data.candidates[0].content.parts[0].text.trim();
      let recommendations;
      
      try {
        // Try parsing the response directly
        recommendations = JSON.parse(responseText);
      } catch (parseError) {
        // If direct parsing fails, try to extract JSON from the response
        const jsonMatch = responseText.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
          recommendations = JSON.parse(jsonMatch[0]);
        } else {
          throw new Error('Could not parse recommendations from API response');
        }
      }
      
      if (!Array.isArray(recommendations)) {
        throw new Error('Invalid recommendations format');
      }

      router.push({
        pathname: '/results',
        params: { recommendations: JSON.stringify(recommendations) }
      });
    } catch (error) {
      console.error('Error:', error);
      
      let errorMessage = 'Failed to generate recommendations. Please try again.';
      
      if (axios.isAxiosError(error)) {
        if (error.response) {
          if (error.response.status === 400) {
            errorMessage = 'Invalid API key. Please check your Gemini API key configuration.';
          } else if (error.response.status === 403) {
            errorMessage = 'API access denied. Please check your Gemini API key permissions.';
          } else if (error.response.status === 404) {
            errorMessage = 'Model not found. Please check the API endpoint configuration.';
            // Fallback to local recommendations
            const localRecommendations = getLocalRecommendations();
            if (localRecommendations.length > 0) {
              router.push({
                pathname: '/results',
                params: { recommendations: JSON.stringify(localRecommendations) }
              });
              return;
            }
          } else if (error.response.status === 429) {
            errorMessage = 'API rate limit exceeded. Using local recommendations instead.';
            const localRecommendations = getLocalRecommendations();
            if (localRecommendations.length > 0) {
              router.push({
                pathname: '/results',
                params: { recommendations: JSON.stringify(localRecommendations) }
              });
              return;
            }
          } else {
            errorMessage = `API Error: ${error.response.status} - ${error.response.data?.error?.message || 'Unknown error'}`;
          }
        } else if (error.request) {
          errorMessage = 'No response received from the API. Please check your internet connection.';
        }
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }

      Alert.alert('Error', errorMessage);
    } finally {
      setIsLoading(false);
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
      <Text style={styles.title}>
        Gift Recommendation
      </Text>
      
      <View style={styles.formContainer}>
        <Text style={styles.sectionTitle}>Personal Details</Text>
        
        <TextInput
          label="Age"
          value={age}
          onChangeText={setAge}
          keyboardType="numeric"
          style={styles.input}
        />

        <Text style={styles.label}>Gender</Text>
        <SegmentedButtons
          value={gender}
          onValueChange={setGender}
          buttons={[
            { value: 'male', label: 'Male' },
            { value: 'female', label: 'Female' },
            { value: 'other', label: 'Other' },
          ]}
          style={styles.segmentedButtons}
        />

        <TextInput
          label="Relation"
          value={relation}
          onChangeText={setRelation}
          style={styles.input}
        />

        <TextInput
          label="Profession"
          value={profession}
          onChangeText={setProfession}
          style={styles.input}
        />

        <TextInput
          label="Hobbies/Interests"
          value={hobbies}
          onChangeText={setHobbies}
          style={styles.input}
          multiline
        />

        <TextInput
          label="Occasion"
          value={occasion}
          onChangeText={setOccasion}
          style={styles.input}
        />

        <TextInput
          label="Budget (₹)"
          value={budget}
          onChangeText={setBudget}
          keyboardType="numeric"
          style={styles.input}
        />

        <Button
          mode="contained"
          onPress={handleSubmit}
          style={styles.button}
          disabled={isLoading}
        >
          Get Recommendations
        </Button>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  title: {
    textAlign: 'center',
    marginVertical: 20,
    fontSize: 24,
    fontWeight: 'bold',
  },
  formContainer: {
    padding: 20,
  },
  sectionTitle: {
    marginBottom: 15,
    marginTop: 10,
    fontSize: 18,
    fontWeight: '500',
  },
  input: {
    marginBottom: 15,
  },
  label: {
    marginBottom: 8,
    fontSize: 14,
  },
  segmentedButtons: {
    marginBottom: 15,
  },
  button: {
    marginTop: 20,
    marginBottom: 30,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
  },
}); 