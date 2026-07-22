import React from 'react'
import LinearGradient from 'react-native-linear-gradient';
import { createShimmerPlaceholder } from 'react-native-shimmer-placeholder';
import { View, StyleSheet } from 'react-native';

const Shimmer = createShimmerPlaceholder(LinearGradient)

export const ShimmerPlaceholder = ({style, children, width, height}) => {
    return (
        <Shimmer 
            width={width}
            height={height}
            style={[style, shimmerStyle.shimmer]}>
            {children}
        </Shimmer>
    )
}



export const SearchShimmer = ({isLoading}) => {
    return (
        <View style={{flex: 1, borderRadius: 16, padding: 16, borderWidth: 1, marginBottom: 16, borderColor: 'gray'}}>
            <ShimmerPlaceholder visible={isLoading} width={200}/>
            <ShimmerPlaceholder visible={isLoading} width={300} style={{marginTop: 10}}/>
        </View>
    )
}

export const TarrifShimmer = ({isLoading}) => {
    return (
        <View style={{flex: 1, borderRadius: 16, padding: 16, borderWidth: 1, margin: 16, borderColor: 'gray'}}>
            <ShimmerPlaceholder visible={isLoading} width={200}/>
            <ShimmerPlaceholder visible={isLoading} width={100} style={{marginTop: 10}}/>
            <ShimmerPlaceholder visible={isLoading} width={300} style={{marginTop: 10}}/>
        </View>
    )
}

export const shimmerStyle = StyleSheet.create({
    shimmer: {
        borderRadius: 16
    }
})
